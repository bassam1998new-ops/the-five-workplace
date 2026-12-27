import { createParticipant } from "./sessions.ts";
import { buildDirectPairKey, RING_TIMEOUT_MS } from "./transitions.ts";
import {
  CallDomainError,
  type CallEffect,
  type CallParticipant,
  type CallState,
  type CallTransitionResult,
  type CreateCallInput,
} from "./types.ts";

interface InitialCallShape {
  readonly status: "idle" | "ringing";
  readonly sourceId: string | null;
  readonly pairKey: string | null;
  readonly startedBy: string | null;
  readonly inviteeIds: readonly string[];
}

function validateInvitees(startedBy: string | null, inviteeIds: readonly string[]): readonly string[] {
  const unique = new Set<string>();
  for (const personId of inviteeIds) {
    if (personId.length === 0) {
      throw new CallDomainError("WP_VALIDATION", "Invitee person id must not be empty.");
    }
    if (personId === startedBy) {
      throw new CallDomainError("WP_CANNOT_CALL_SELF", "A person cannot invite themselves to a call.");
    }
    if (unique.has(personId)) {
      throw new CallDomainError("WP_VALIDATION", "Duplicate invitee ids are not allowed.");
    }
    unique.add(personId);
  }
  return Array.from(unique);
}

function validateDirectShape(
  startedBy: string | null,
  sourceId: string | null,
  invitees: readonly string[],
): InitialCallShape {
  if (startedBy === null || startedBy.length === 0) {
    throw new CallDomainError("WP_VALIDATION", "Direct calls require a starter.");
  }
  if (sourceId !== null) {
    throw new CallDomainError("WP_VALIDATION", "Direct calls must not have a sourceId.");
  }
  const targetId = invitees[0];
  if (invitees.length !== 1 || targetId === undefined) {
    throw new CallDomainError("WP_VALIDATION", "Direct calls require exactly one invitee.");
  }
  return {
    status: "ringing",
    sourceId: null,
    pairKey: buildDirectPairKey(startedBy, targetId),
    startedBy,
    inviteeIds: [targetId],
  };
}

function validateHuddleShape(
  startedBy: string | null,
  sourceId: string | null,
  invitees: readonly string[],
): InitialCallShape {
  if (startedBy === null || startedBy.length === 0 || sourceId === null || sourceId.length === 0) {
    throw new CallDomainError("WP_VALIDATION", "Huddles require a starter and channel sourceId.");
  }
  return {
    status: invitees.length > 0 ? "ringing" : "idle",
    sourceId,
    pairKey: null,
    startedBy,
    inviteeIds: invitees,
  };
}

function validateIdleOnlyShape(
  kind: "room" | "meeting",
  startedBy: string | null,
  sourceId: string | null,
  invitees: readonly string[],
): InitialCallShape {
  if (sourceId === null || sourceId.length === 0) {
    throw new CallDomainError("WP_VALIDATION", `${kind} calls require a sourceId.`);
  }
  if (invitees.length > 0) {
    throw new CallDomainError("WP_VALIDATION", `${kind} calls do not ring invitees.`);
  }
  return { status: "idle", sourceId, pairKey: null, startedBy, inviteeIds: [] };
}

function validateInitialShape(input: CreateCallInput): InitialCallShape {
  const sourceId = input.sourceId ?? null;
  const startedBy = input.startedBy ?? null;
  const invitees = validateInvitees(startedBy, input.inviteeIds ?? []);

  switch (input.kind) {
    case "direct":
      return validateDirectShape(startedBy, sourceId, invitees);
    case "huddle":
      return validateHuddleShape(startedBy, sourceId, invitees);
    case "room":
    case "meeting":
      return validateIdleOnlyShape(input.kind, startedBy, sourceId, invitees);
  }
}

/** Creates a validated initial call state and its creation effects for any of the four call kinds. */
export function createCall(input: CreateCallInput): CallTransitionResult {
  if (input.id.length === 0 || input.orgId.length === 0 || input.livekitRoom.length === 0) {
    throw new CallDomainError("WP_VALIDATION", "Call id, orgId and livekitRoom are required.");
  }
  const shape = validateInitialShape(input);
  const participants: Record<string, CallParticipant> = {};
  if (shape.startedBy !== null) {
    participants[shape.startedBy] = createParticipant(shape.startedBy, "host", "none");
  }
  for (const inviteeId of shape.inviteeIds) {
    participants[inviteeId] = createParticipant(inviteeId, "invitee", "ringing");
  }

  const state: CallState = {
    id: input.id,
    orgId: input.orgId,
    kind: input.kind,
    sourceId: shape.sourceId,
    pairKey: shape.pairKey,
    livekitRoom: input.livekitRoom,
    livekitSid: input.livekitSid ?? null,
    status: shape.status,
    startedBy: shape.startedBy,
    hostId: shape.startedBy,
    createdAtMs: input.createdAtMs,
    ringExpiresAtMs: shape.status === "ringing" ? input.createdAtMs + RING_TIMEOUT_MS : null,
    liveAtMs: null,
    endedAtMs: null,
    endReason: null,
    roomClosedAtMs: null,
    peakParticipants: 0,
    revision: 1,
    participants,
    seenEventIds: [],
  };

  const effects: CallEffect[] = [];
  if (shape.startedBy !== null) {
    effects.push({
      type: "event.call_started",
      callId: state.id,
      kind: state.kind,
      sourceId: state.sourceId,
      startedBy: shape.startedBy,
      invitedPersonIds: shape.inviteeIds,
    });
  }
  if (shape.inviteeIds.length > 0) {
    effects.push({ type: "realtime.call_ring", callId: state.id, targetPersonIds: shape.inviteeIds });
  }
  return { outcome: "applied", state, effects, deleteRoom: false };
}
