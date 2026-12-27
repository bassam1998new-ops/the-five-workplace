import { createCall } from "./create-call.ts";
import {
  callCancelEffects,
  callEndedEffect,
  callMissedEffect,
  callStateEffect,
  deleteRoomEffect,
  ignoredResult,
  listRingingPersonIds,
  settleAllParticipants,
} from "./effects.ts";
import { applyLivekitEvent } from "./livekit-events.ts";
import { countConnectedParticipants, isParticipantConnected } from "./sessions.ts";
import {
  assertCallStatusTransition,
  buildDirectPairKey,
  canTransitionCallStatus,
  CALL_KINDS,
  CALL_STATUSES,
  isJoinableCallStatus,
  isTerminalCallStatus,
  RING_TIMEOUT_MS,
  RING_TIMEOUT_SECONDS,
} from "./transitions.ts";
import {
  CallDomainError,
  type CallAction,
  type CallActorRole,
  type CallKind,
  type CallParticipant,
  type CallState,
  type CallStatus,
  type CallTransitionResult,
  type DeclineCallInput,
  type EndCallInput,
  type JoinCallDecision,
  type JoinCallInput,
  type LivekitCallEvent,
} from "./types.ts";

export {
  applyLivekitEvent,
  assertCallStatusTransition,
  buildDirectPairKey,
  CALL_KINDS,
  CALL_STATUSES,
  CallDomainError,
  canTransitionCallStatus,
  countConnectedParticipants,
  createCall,
  isJoinableCallStatus,
  isParticipantConnected,
  isTerminalCallStatus,
  RING_TIMEOUT_MS,
  RING_TIMEOUT_SECONDS,
};

export type { CallAction, CallKind, CallState, CallStatus, CallTransitionResult, LivekitCallEvent };

/**
 * Checks whether an actor may receive a join token for this call without mutating call state
 * (`join_call` never changes status; LiveKit webhooks are the source of truth for `live`).
 */
export function canJoinCall(state: CallState, input: JoinCallInput): JoinCallDecision {
  if (!isJoinableCallStatus(state.status)) {
    throw new CallDomainError("WP_CALL_NOT_JOINABLE", `Call ${state.id} is ${state.status}.`);
  }
  const existing = state.participants[input.actorPersonId];
  if (existing !== undefined) {
    return { joinable: true, role: existing.role };
  }
  if (state.kind === "direct") {
    throw new CallDomainError("WP_FORBIDDEN", "Only participants of a direct call may join it.");
  }
  return { joinable: true, role: "joiner" };
}

/** Records an invitee declining a ring. When no invitee remains ringing, the call becomes `declined`. */
export function declineCall(state: CallState, input: DeclineCallInput): CallTransitionResult {
  if (isTerminalCallStatus(state.status)) {
    throw new CallDomainError("WP_INVALID_TRANSITION", `Cannot decline a ${state.status} call.`);
  }
  const actor = state.participants[input.actorPersonId];
  if (actor?.ringState !== "ringing") {
    throw new CallDomainError("WP_INVALID_TRANSITION", "Only a ringing invitee can decline a call.");
  }
  const updatedParticipants: Readonly<Record<string, CallParticipant>> = {
    ...state.participants,
    [input.actorPersonId]: { ...actor, ringState: "declined" },
  };
  const stillRinging = listRingingPersonIds(updatedParticipants);
  if (state.status === "ringing" && stillRinging.length === 0) {
    assertCallStatusTransition(state.kind, "ringing", "declined");
    const settled = settleAllParticipants(updatedParticipants, input.atMs, "declined");
    const next: CallState = {
      ...state,
      status: "declined",
      ringExpiresAtMs: null,
      endedAtMs: input.atMs,
      endReason: "declined",
      revision: state.revision + 1,
      participants: settled,
    };
    return {
      outcome: "applied_delete_room",
      state: next,
      effects: [
        callStateEffect(next),
        callEndedEffect(next, "declined", input.atMs),
        deleteRoomEffect(next.livekitRoom),
      ],
      deleteRoom: true,
    };
  }
  const next: CallState = {
    ...state,
    ringExpiresAtMs: stillRinging.length === 0 ? null : state.ringExpiresAtMs,
    revision: state.revision + 1,
    participants: updatedParticipants,
  };
  return { outcome: "applied", state: next, effects: [callStateEffect(next)], deleteRoom: false };
}

function isAdminRole(role: CallActorRole): boolean {
  return role === "owner" || role === "admin";
}

function canEndLiveCall(state: CallState, input: EndCallInput): boolean {
  if (isAdminRole(input.actorRole)) {
    return true;
  }
  if (input.actorPersonId === state.startedBy || input.actorPersonId === state.hostId) {
    return true;
  }
  return state.kind === "direct" && state.participants[input.actorPersonId] !== undefined;
}

function cancelRingingByCaller(state: CallState, input: EndCallInput): CallTransitionResult {
  if (input.actorPersonId !== state.startedBy) {
    throw new CallDomainError("WP_INVALID_TRANSITION", "Only the caller can cancel a ringing call.");
  }
  assertCallStatusTransition(state.kind, "ringing", "cancelled");
  const ringingIds = listRingingPersonIds(state.participants);
  const settled = settleAllParticipants(state.participants, input.atMs, "cancelled");
  const next: CallState = {
    ...state,
    status: "cancelled",
    ringExpiresAtMs: null,
    endedAtMs: input.atMs,
    endReason: "cancelled",
    revision: state.revision + 1,
    participants: settled,
  };
  return {
    outcome: "applied_delete_room",
    state: next,
    effects: [
      ...callCancelEffects(next.id, ringingIds, "cancelled"),
      callStateEffect(next),
      callEndedEffect(next, "cancelled", input.atMs),
      deleteRoomEffect(next.livekitRoom),
    ],
    deleteRoom: true,
  };
}

/**
 * Handles an explicit `end_call` command (WP-39 #54).
 * Cancels `ringing` (caller only) immediately and authorizes room deletion on `live`
 * (direct participant, starter, host, or owner/admin) without moving to `ended` until LiveKit
 * confirms `room_finished`. Any other state or actor raises `WP_INVALID_TRANSITION`.
 */
export function endCall(state: CallState, input: EndCallInput): CallTransitionResult {
  if (state.status === "ringing") {
    return cancelRingingByCaller(state, input);
  }
  if (state.status === "live" && canEndLiveCall(state, input)) {
    return {
      outcome: "applied_delete_room",
      state,
      effects: [deleteRoomEffect(state.livekitRoom)],
      deleteRoom: true,
    };
  }
  throw new CallDomainError(
    "WP_INVALID_TRANSITION",
    `Cannot end ${state.kind} call in ${state.status} state for this actor.`,
  );
}

function markRingingParticipantsMissed(
  participants: Readonly<Record<string, CallParticipant>>,
): Readonly<Record<string, CallParticipant>> {
  const next: Record<string, CallParticipant> = {};
  for (const [personId, participant] of Object.entries(participants)) {
    next[personId] =
      participant.ringState === "ringing" ? { ...participant, ringState: "missed" } : participant;
  }
  return next;
}

function expireLiveCallRings(state: CallState, missedPersonIds: readonly string[]): CallTransitionResult {
  const next: CallState = {
    ...state,
    ringExpiresAtMs: null,
    revision: state.revision + 1,
    participants: markRingingParticipantsMissed(state.participants),
  };
  return {
    outcome: "applied",
    state: next,
    effects: [
      ...callCancelEffects(next.id, missedPersonIds, "missed"),
      callStateEffect(next),
      callMissedEffect(next, missedPersonIds),
    ],
    deleteRoom: false,
  };
}

/**
 * Expires unanswered rings once `atMs >= ringExpiresAtMs` (45 seconds after start).
 * Moves a `ringing` call to `missed`, and stops lingering rings on a `live` call without
 * ending the call or disconnecting active participants.
 */
export function expireRingingCall(state: CallState, atMs: number): CallTransitionResult {
  if (state.ringExpiresAtMs === null || atMs < state.ringExpiresAtMs) {
    return ignoredResult(state);
  }
  const missedPersonIds = listRingingPersonIds(state.participants);
  if (state.status === "live") {
    return missedPersonIds.length === 0 ? ignoredResult(state) : expireLiveCallRings(state, missedPersonIds);
  }
  if (state.status !== "ringing") {
    return ignoredResult(state);
  }
  assertCallStatusTransition(state.kind, "ringing", "missed");
  const settled = settleAllParticipants(state.participants, atMs, "missed");
  const next: CallState = {
    ...state,
    status: "missed",
    ringExpiresAtMs: null,
    endedAtMs: atMs,
    endReason: "ring_timeout",
    revision: state.revision + 1,
    participants: settled,
  };
  return {
    outcome: "applied_delete_room",
    state: next,
    effects: [
      ...callCancelEffects(next.id, missedPersonIds, "missed"),
      callStateEffect(next),
      callMissedEffect(next, missedPersonIds),
      deleteRoomEffect(next.livekitRoom),
    ],
    deleteRoom: true,
  };
}

/**
 * Terminates a non-terminal call when LiveKit room creation or media recovery fails unrecoverably,
 * ensuring a call can never remain stuck if LiveKit is unreachable or drops a room.
 */
export function failCallMedia(state: CallState, atMs: number): CallTransitionResult {
  if (isTerminalCallStatus(state.status)) {
    return ignoredResult(state);
  }
  const nextStatus = state.status === "ringing" ? "cancelled" : "ended";
  const endedOutcome = state.status === "ringing" ? "cancelled" : "completed";
  assertCallStatusTransition(state.kind, state.status, nextStatus);
  const ringingIds = listRingingPersonIds(state.participants);
  const settled = settleAllParticipants(state.participants, atMs, "cancelled");
  const next: CallState = {
    ...state,
    status: nextStatus,
    ringExpiresAtMs: null,
    endedAtMs: atMs,
    endReason: "media_error",
    revision: state.revision + 1,
    participants: settled,
  };
  return {
    outcome: "applied",
    state: next,
    effects: [
      ...callCancelEffects(next.id, ringingIds, "media_error"),
      callStateEffect(next),
      callEndedEffect(next, endedOutcome, atMs),
    ],
    deleteRoom: false,
  };
}

/** Unified pure reducer over every call command and LiveKit webhook event. */
export function applyCallAction(state: CallState, action: CallAction): CallTransitionResult {
  switch (action.type) {
    case "decline":
      return declineCall(state, action.input);
    case "end":
      return endCall(state, action.input);
    case "expire_ringing":
      return expireRingingCall(state, action.atMs);
    case "fail_media":
      return failCallMedia(state, action.atMs);
    case "livekit":
      return applyLivekitEvent(state, action.event);
  }
}
