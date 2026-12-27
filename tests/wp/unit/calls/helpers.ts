import {
  applyCallAction,
  applyLivekitEvent,
  CallDomainError,
  countConnectedParticipants,
  createCall,
  isParticipantConnected,
  isTerminalCallStatus,
  type CallAction,
  type CallState,
  type CallTransitionResult,
  type LivekitCallEvent,
} from "../../../../lib/wp/calls/domain/call-state.ts";
import type { CallErrorCode, CallParticipant } from "../../../../lib/wp/calls/domain/types.ts";

export const ORG_ID = "org-northwind";
export const CALLER = "person-daniel";
export const CALLEE = "person-priya";
export const THIRD = "person-omar";
export const FOURTH = "person-lina";
export const ROOM_DIRECT = "wp_org-northwind_direct_call-1";
export const ROOM_HUDDLE = "wp_org-northwind_huddle_call-2";
export const ROOM_OFFICE = "wp_org-northwind_room_room-1";
export const ROOM_MEETING = "wp_org-northwind_meeting_call-4";
export const T0 = 1_700_000_000_000;

export function startDirect(createdAtMs = T0): CallTransitionResult {
  return createCall({
    id: "call-1",
    orgId: ORG_ID,
    kind: "direct",
    livekitRoom: ROOM_DIRECT,
    startedBy: CALLER,
    inviteeIds: [CALLEE],
    createdAtMs,
  });
}

export function startHuddle(inviteeIds?: readonly string[]): CallTransitionResult {
  return createCall({
    id: "call-2",
    orgId: ORG_ID,
    kind: "huddle",
    sourceId: "chan-design",
    livekitRoom: ROOM_HUDDLE,
    startedBy: CALLER,
    createdAtMs: T0,
    ...(inviteeIds !== undefined ? { inviteeIds } : {}),
  });
}

interface SessionEventInput {
  readonly eventId: string;
  readonly roomName?: string;
  readonly roomSid?: string;
  readonly personId: string;
  readonly sessionId: string;
  readonly atMs: number;
}

export function lkJoin(input: SessionEventInput): LivekitCallEvent {
  return {
    type: "participant_joined",
    eventId: input.eventId,
    roomName: input.roomName ?? ROOM_DIRECT,
    roomSid: input.roomSid ?? "RM_1",
    personId: input.personId,
    sessionId: input.sessionId,
    atMs: input.atMs,
  };
}

export function lkLeave(input: SessionEventInput): LivekitCallEvent {
  return {
    type: "participant_left",
    eventId: input.eventId,
    roomName: input.roomName ?? ROOM_DIRECT,
    roomSid: input.roomSid ?? "RM_1",
    personId: input.personId,
    sessionId: input.sessionId,
    atMs: input.atMs,
  };
}

export function lkFinish(
  eventId: string,
  atMs: number,
  roomName = ROOM_DIRECT,
  roomSid = "RM_1",
): LivekitCallEvent {
  return { type: "room_finished", eventId, roomName, roomSid, atMs };
}

export function requireParticipant(state: CallState, personId: string): CallParticipant {
  const participant = state.participants[personId];
  if (participant === undefined) {
    throw new Error(`Expected participant ${personId} in call ${state.id}.`);
  }
  return participant;
}

export function captureDomainErrorCode(fn: () => unknown): CallErrorCode | null {
  try {
    fn();
    return null;
  } catch (error) {
    if (error instanceof CallDomainError) {
      return error.code;
    }
    throw error;
  }
}

function checkParticipantInvariants(state: CallState, participant: CallParticipant): string[] {
  const issues: string[] = [];
  if (participant.secondsInCall < 0) {
    issues.push(`negative secondsInCall for ${participant.personId}`);
  }
  if (!isTerminalCallStatus(state.status)) {
    return issues;
  }
  if (isParticipantConnected(participant)) {
    issues.push(`connected participant ${participant.personId} on terminal status ${state.status}`);
  }
  if (participant.ringState === "ringing") {
    issues.push(`ringing participant ${participant.personId} on terminal status ${state.status}`);
  }
  return issues;
}

function checkCallInvariants(state: CallState): readonly string[] {
  const violations: string[] = [];
  const connected = countConnectedParticipants(state.participants);
  if (state.peakParticipants < connected) {
    violations.push(
      `peakParticipants (${String(state.peakParticipants)}) < connected (${String(connected)})`,
    );
  }
  if (state.revision < 1) {
    violations.push(`revision (${String(state.revision)}) < 1`);
  }
  const hasRingingInvitees = Object.values(state.participants).some(
    (participant) => participant.ringState === "ringing",
  );
  if (state.status === "ringing" && !hasRingingInvitees) {
    violations.push("ringing call has no ringing invitees");
  }
  if (hasRingingInvitees !== (state.ringExpiresAtMs !== null)) {
    violations.push(`ringExpiresAtMs mismatch for status ${state.status}`);
  }
  if (isTerminalCallStatus(state.status) && (state.endedAtMs === null || state.endReason === null)) {
    violations.push(`terminal status ${state.status} missing endedAtMs or endReason`);
  }
  for (const participant of Object.values(state.participants)) {
    violations.push(...checkParticipantInvariants(state, participant));
  }
  return violations;
}

export function applyLivekitSequence(state: CallState, events: readonly LivekitCallEvent[]): CallState {
  let current = state;
  for (const event of events) {
    current = applyLivekitEvent(current, event).state;
  }
  return current;
}

interface TerminalSnapshot {
  readonly status: CallState["status"];
  readonly endedAtMs: number | null;
  readonly endReason: CallState["endReason"];
}

interface PermutationSummary {
  readonly violations: readonly string[];
  readonly terminalEventCount: number;
  readonly finalStatus: CallState["status"];
  readonly roomClosedAtMs: number | null;
}

function terminalMismatch(snapshot: TerminalSnapshot, state: CallState): boolean {
  return (
    state.status !== snapshot.status ||
    state.endedAtMs !== snapshot.endedAtMs ||
    state.endReason !== snapshot.endReason
  );
}

function countTerminalEffects(result: ReturnType<typeof applyCallAction>): number {
  return result.effects.filter(
    (effect) => effect.type === "event.call_ended" || effect.type === "event.call_missed",
  ).length;
}

export function runPermutation(
  initial: CallState,
  sequence: readonly CallAction[],
  allowedErrorAction: CallAction["type"],
): PermutationSummary {
  let state = initial;
  let terminalSnapshot: TerminalSnapshot | null = null;
  let terminalEventCount = 0;
  const violations: string[] = [];

  for (const action of sequence) {
    const previousRevision = state.revision;
    let result;
    try {
      result = applyCallAction(state, action);
    } catch (error) {
      if (!(error instanceof CallDomainError) || action.type !== allowedErrorAction) {
        violations.push(`unexpected error on ${action.type}`);
      }
      continue;
    }
    state = result.state;
    if (state.revision < previousRevision) {
      violations.push("revision decreased");
    }
    violations.push(...checkCallInvariants(state));
    terminalEventCount += countTerminalEffects(result);
    if (isTerminalCallStatus(state.status)) {
      terminalSnapshot ??= { status: state.status, endedAtMs: state.endedAtMs, endReason: state.endReason };
      if (terminalMismatch(terminalSnapshot, state)) {
        violations.push(`terminal call mutated from ${terminalSnapshot.status} to ${state.status}`);
      }
    }
  }
  return { violations, terminalEventCount, finalStatus: state.status, roomClosedAtMs: state.roomClosedAtMs };
}

export function permute<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) {
    return [[...items]];
  }
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += 1) {
    const current = items[i];
    if (current === undefined) {
      continue;
    }
    const rest = [...items.slice(0, i), ...items.slice(i + 1)];
    for (const sub of permute(rest)) {
      result.push([current, ...sub]);
    }
  }
  return result;
}
