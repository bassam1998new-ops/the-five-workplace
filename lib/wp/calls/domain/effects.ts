import { closeAllOpenSessions, countEverJoinedParticipants } from "./sessions.ts";
import { RING_TIMEOUT_SECONDS } from "./transitions.ts";
import type {
  CallCancelReason,
  CallEffect,
  CallEndedOutcome,
  CallParticipant,
  CallState,
  CallTransitionResult,
  RingState,
} from "./types.ts";

/** Returns person ids of invitees currently in the `ringing` ring state. */
export function listRingingPersonIds(
  participants: Readonly<Record<string, CallParticipant>>,
): readonly string[] {
  const ids: string[] = [];
  for (const participant of Object.values(participants)) {
    if (participant.ringState === "ringing") {
      ids.push(participant.personId);
    }
  }
  return ids;
}

/** Closes every open device session across all participants and settles any lingering rings. */
export function settleAllParticipants(
  participants: Readonly<Record<string, CallParticipant>>,
  atMs: number,
  ringFallback: RingState | null,
): Readonly<Record<string, CallParticipant>> {
  const next: Record<string, CallParticipant> = {};
  for (const [personId, participant] of Object.entries(participants)) {
    next[personId] = closeAllOpenSessions(participant, atMs, ringFallback);
  }
  return next;
}

/** Builds a `realtime.call_state` broadcast effect for the updated call state. */
export function callStateEffect(state: CallState): CallEffect {
  return {
    type: "realtime.call_state",
    callId: state.id,
    status: state.status,
    revision: state.revision,
  };
}

/** Builds a `wp.call.ended` domain event effect with duration and distinct joiner count. */
export function callEndedEffect(state: CallState, outcome: CallEndedOutcome, endedAtMs: number): CallEffect {
  const durationSeconds =
    state.liveAtMs === null ? 0 : Math.max(0, Math.floor((endedAtMs - state.liveAtMs) / 1_000));
  return {
    type: "event.call_ended",
    callId: state.id,
    kind: state.kind,
    outcome,
    durationSeconds,
    participantCount: countEverJoinedParticipants(state.participants),
  };
}

/** Builds a `wp.call.missed` domain event effect for an expired ringing call. */
export function callMissedEffect(state: CallState, missedPersonIds: readonly string[]): CallEffect {
  return {
    type: "event.call_missed",
    callId: state.id,
    kind: state.kind,
    callerPersonId: state.startedBy,
    missedPersonIds,
    ringSeconds: RING_TIMEOUT_SECONDS,
  };
}

/** Builds a `realtime.call_cancel` effect when there are ringing targets to notify. */
export function callCancelEffects(
  callId: string,
  targetPersonIds: readonly string[],
  reason: CallCancelReason,
): readonly CallEffect[] {
  if (targetPersonIds.length === 0) {
    return [];
  }
  return [{ type: "realtime.call_cancel", callId, targetPersonIds, reason }];
}

/** Builds a `media.delete_room` effect to tear down the LiveKit room. */
export function deleteRoomEffect(roomName: string): CallEffect {
  return { type: "media.delete_room", roomName };
}

/** Helper for an ignored transition with no emitted side effects. */
export function ignoredResult(state: CallState): CallTransitionResult {
  return { outcome: "ignored", state, effects: [], deleteRoom: false };
}
