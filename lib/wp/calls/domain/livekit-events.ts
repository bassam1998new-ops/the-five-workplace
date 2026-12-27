import {
  callCancelEffects,
  callEndedEffect,
  callStateEffect,
  deleteRoomEffect,
  ignoredResult,
  listRingingPersonIds,
  settleAllParticipants,
} from "./effects.ts";
import {
  countConnectedParticipants,
  createParticipant,
  isParticipantConnected,
  pickNextHost,
  recordSessionJoined,
  recordSessionLeft,
  type SessionJoinUpdate,
  type SessionLeaveUpdate,
} from "./sessions.ts";
import { assertCallStatusTransition, isTerminalCallStatus } from "./transitions.ts";
import type {
  CallEffect,
  CallParticipant,
  CallState,
  CallTransitionResult,
  LivekitCallEvent,
  LivekitParticipantJoinedEvent,
  LivekitParticipantLeftEvent,
  LivekitRoomFinishedEvent,
  LivekitRoomStartedEvent,
} from "./types.ts";

function withSeenEvent(state: CallState, event: LivekitCallEvent): CallState {
  const livekitSid = state.livekitSid ?? event.roomSid;
  return {
    ...state,
    livekitSid,
    seenEventIds: [...state.seenEventIds, event.eventId],
  };
}

function handleTerminalLivekitEvent(state: CallState, event: LivekitCallEvent): CallTransitionResult {
  const base = withSeenEvent(state, event);
  switch (event.type) {
    case "room_finished": {
      if (state.roomClosedAtMs !== null) {
        return ignoredResult(base);
      }
      const closed: CallState = { ...base, roomClosedAtMs: event.atMs, revision: state.revision + 1 };
      return { outcome: "applied", state: closed, effects: [], deleteRoom: false };
    }
    case "participant_joined": {
      if (state.roomClosedAtMs === null) {
        return {
          outcome: "applied_delete_room",
          state: base,
          effects: [deleteRoomEffect(state.livekitRoom)],
          deleteRoom: true,
        };
      }
      return ignoredResult(base);
    }
    case "participant_left":
    case "room_started":
      return ignoredResult(base);
  }
}

function handleRoomStarted(state: CallState, event: LivekitRoomStartedEvent): CallTransitionResult {
  const boundNewSid = state.livekitSid === null;
  const base = withSeenEvent(state, event);
  if (!boundNewSid) {
    return ignoredResult(base);
  }
  const next: CallState = { ...base, revision: state.revision + 1 };
  return { outcome: "applied", state: next, effects: [], deleteRoom: false };
}

interface ResolvedJoinParticipant {
  readonly participant: CallParticipant;
  readonly startedBy: string | null;
  readonly hostId: string | null;
  readonly emitStarted: boolean;
}

function resolveJoinParticipant(state: CallState, personId: string): ResolvedJoinParticipant | null {
  const existing = state.participants[personId];
  if (existing !== undefined) {
    return {
      participant: existing,
      startedBy: state.startedBy,
      hostId: state.hostId,
      emitStarted: false,
    };
  }
  if (state.kind === "direct") {
    return null;
  }
  const becomesFirstHost = (state.kind === "room" || state.kind === "meeting") && state.startedBy === null;
  return {
    participant: createParticipant(personId, becomesFirstHost ? "host" : "joiner", "none"),
    startedBy: becomesFirstHost ? personId : state.startedBy,
    hostId: becomesFirstHost ? personId : state.hostId,
    emitStarted: becomesFirstHost,
  };
}

function cancelRingingOnCallerLeave(
  base: CallState,
  participants: Readonly<Record<string, CallParticipant>>,
  atMs: number,
): CallTransitionResult {
  assertCallStatusTransition(base.kind, base.status, "cancelled");
  const ringingIds = listRingingPersonIds(participants);
  const settled = settleAllParticipants(participants, atMs, "cancelled");
  const next: CallState = {
    ...base,
    status: "cancelled",
    ringExpiresAtMs: null,
    endedAtMs: atMs,
    endReason: "cancelled",
    revision: base.revision + 1,
    participants: settled,
  };
  const effects: CallEffect[] = [
    ...callCancelEffects(next.id, ringingIds, "cancelled"),
    callStateEffect(next),
    callEndedEffect(next, "cancelled", atMs),
    deleteRoomEffect(next.livekitRoom),
  ];
  return { outcome: "applied_delete_room", state: next, effects, deleteRoom: true };
}

interface LifecyclePatch {
  readonly status: CallState["status"];
  readonly liveAtMs: number | null;
  readonly ringExpiresAtMs: number | null;
}

function resolveJoinStatus(state: CallState, personId: string, atMs: number): LifecyclePatch {
  if (state.status === "idle") {
    assertCallStatusTransition(state.kind, "idle", "live");
    return { status: "live", liveAtMs: atMs, ringExpiresAtMs: null };
  }
  if (state.status === "ringing" && personId !== state.startedBy) {
    assertCallStatusTransition(state.kind, "ringing", "live");
    return { status: "live", liveAtMs: atMs, ringExpiresAtMs: null };
  }
  return { status: state.status, liveAtMs: state.liveAtMs, ringExpiresAtMs: state.ringExpiresAtMs };
}

function callerAlreadyLeftWhileRinging(
  base: CallState,
  personId: string,
  startedBy: string | null,
  joinUpdate: SessionJoinUpdate,
): boolean {
  return (
    base.status === "ringing" &&
    personId === startedBy &&
    joinUpdate.alreadyClosed &&
    !isParticipantConnected(joinUpdate.participant)
  );
}

function finalizeParticipantJoined(
  next: CallState,
  emitStarted: boolean,
  joinUpdate: SessionJoinUpdate,
): CallTransitionResult {
  const effects: CallEffect[] = [];
  if (emitStarted && next.startedBy !== null) {
    effects.push({
      type: "event.call_started",
      callId: next.id,
      kind: next.kind,
      sourceId: next.sourceId,
      startedBy: next.startedBy,
      invitedPersonIds: [],
    });
  }
  effects.push(callStateEffect(next));
  const shouldDeleteDirect =
    next.kind === "direct" &&
    next.status === "live" &&
    joinUpdate.alreadyClosed &&
    !isParticipantConnected(joinUpdate.participant);
  if (shouldDeleteDirect) {
    effects.push(deleteRoomEffect(next.livekitRoom));
    return { outcome: "applied_delete_room", state: next, effects, deleteRoom: true };
  }
  return { outcome: "applied", state: next, effects, deleteRoom: false };
}

function handleParticipantJoined(
  state: CallState,
  event: LivekitParticipantJoinedEvent,
): CallTransitionResult {
  const base = withSeenEvent(state, event);
  const resolved = resolveJoinParticipant(base, event.personId);
  if (resolved === null) {
    return ignoredResult(base);
  }
  const joinUpdate = recordSessionJoined(resolved.participant, event.sessionId, event.atMs);
  if (!joinUpdate.changed) {
    return ignoredResult(base);
  }
  const participants: Readonly<Record<string, CallParticipant>> = {
    ...base.participants,
    [event.personId]: joinUpdate.participant,
  };
  if (callerAlreadyLeftWhileRinging(base, event.personId, resolved.startedBy, joinUpdate)) {
    return cancelRingingOnCallerLeave(base, participants, joinUpdate.participant.lastLeftAtMs ?? event.atMs);
  }
  const connected = countConnectedParticipants(participants);
  const next: CallState = {
    ...base,
    ...resolveJoinStatus(base, event.personId, event.atMs),
    startedBy: resolved.startedBy,
    hostId: resolved.hostId,
    peakParticipants: Math.max(base.peakParticipants, connected, 1),
    revision: base.revision + 1,
    participants,
  };
  return finalizeParticipantJoined(next, resolved.emitStarted, joinUpdate);
}

function resolveHostAfterLeave(
  base: CallState,
  participants: Readonly<Record<string, CallParticipant>>,
  personId: string,
  fullyDisconnected: boolean,
): string | null {
  if (!fullyDisconnected || base.kind === "direct" || base.hostId !== personId) {
    return base.hostId;
  }
  return pickNextHost(participants, personId) ?? base.hostId;
}

function finalizeParticipantLeft(
  next: CallState,
  leaveUpdate: SessionLeaveUpdate,
  fullyDisconnected: boolean,
): CallTransitionResult {
  if (fullyDisconnected && next.status === "live" && next.kind === "direct") {
    return {
      outcome: "applied_delete_room",
      state: next,
      effects: [callStateEffect(next), deleteRoomEffect(next.livekitRoom)],
      deleteRoom: true,
    };
  }
  return {
    outcome: "applied",
    state: next,
    effects: leaveUpdate.closedOpenSession ? [callStateEffect(next)] : [],
    deleteRoom: false,
  };
}

function handleParticipantLeft(state: CallState, event: LivekitParticipantLeftEvent): CallTransitionResult {
  const base = withSeenEvent(state, event);
  const existing = base.participants[event.personId];
  if (existing === undefined && base.kind === "direct") {
    return ignoredResult(base);
  }
  const target = existing ?? createParticipant(event.personId, "joiner", "none");
  const leaveUpdate = recordSessionLeft(target, event.sessionId, event.atMs);
  if (!leaveUpdate.changed) {
    return ignoredResult(base);
  }
  const participants: Readonly<Record<string, CallParticipant>> = {
    ...base.participants,
    [event.personId]: leaveUpdate.participant,
  };
  const fullyDisconnected = leaveUpdate.closedOpenSession && !isParticipantConnected(leaveUpdate.participant);
  if (fullyDisconnected && base.status === "ringing" && event.personId === base.startedBy) {
    return cancelRingingOnCallerLeave(base, participants, event.atMs);
  }
  const next: CallState = {
    ...base,
    hostId: resolveHostAfterLeave(base, participants, event.personId, fullyDisconnected),
    revision: base.revision + 1,
    participants,
  };
  return finalizeParticipantLeft(next, leaveUpdate, fullyDisconnected);
}

function handleRoomFinished(state: CallState, event: LivekitRoomFinishedEvent): CallTransitionResult {
  const base = withSeenEvent(state, event);
  if (base.status === "ringing") {
    assertCallStatusTransition(base.kind, "ringing", "cancelled");
    const ringingIds = listRingingPersonIds(base.participants);
    const settled = settleAllParticipants(base.participants, event.atMs, "cancelled");
    const next: CallState = {
      ...base,
      status: "cancelled",
      ringExpiresAtMs: null,
      endedAtMs: event.atMs,
      endReason: "cancelled",
      roomClosedAtMs: event.atMs,
      revision: base.revision + 1,
      participants: settled,
    };
    return {
      outcome: "applied",
      state: next,
      effects: [
        ...callCancelEffects(next.id, ringingIds, "cancelled"),
        callStateEffect(next),
        callEndedEffect(next, "cancelled", event.atMs),
      ],
      deleteRoom: false,
    };
  }

  const endReason = base.status === "idle" ? "idle_timeout" : "room_finished";
  assertCallStatusTransition(base.kind, base.status, "ended");
  const settled = settleAllParticipants(base.participants, event.atMs, "missed");
  const next: CallState = {
    ...base,
    status: "ended",
    ringExpiresAtMs: null,
    endedAtMs: event.atMs,
    endReason,
    roomClosedAtMs: event.atMs,
    revision: base.revision + 1,
    participants: settled,
  };
  return {
    outcome: "applied",
    state: next,
    effects: [callStateEffect(next), callEndedEffect(next, "completed", event.atMs)],
    deleteRoom: false,
  };
}

/**
 * Applies a verified LiveKit webhook event to a call state.
 * Deduplicates by `eventId`, validates `roomName` and `roomSid`, never resurrects terminal calls,
 * and handles out-of-order or multi-device participant events without stranding a call.
 */
export function applyLivekitEvent(state: CallState, event: LivekitCallEvent): CallTransitionResult {
  if (state.seenEventIds.includes(event.eventId)) {
    return { outcome: "duplicate", state, effects: [], deleteRoom: false };
  }
  if (event.roomName !== state.livekitRoom) {
    return ignoredResult(state);
  }
  if (state.livekitSid !== null && event.roomSid !== state.livekitSid) {
    return ignoredResult(state);
  }
  if (isTerminalCallStatus(state.status)) {
    return handleTerminalLivekitEvent(state, event);
  }
  switch (event.type) {
    case "room_started":
      return handleRoomStarted(state, event);
    case "participant_joined":
      return handleParticipantJoined(state, event);
    case "participant_left":
      return handleParticipantLeft(state, event);
    case "room_finished":
      return handleRoomFinished(state, event);
  }
}
