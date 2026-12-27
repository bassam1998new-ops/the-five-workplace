import type { CallParticipant, DeviceSession, ParticipantRole, RingState } from "./types.ts";

interface ClosedInterval {
  readonly startMs: number;
  readonly endMs: number;
}

/** Creates an empty participant record with no device sessions. */
export function createParticipant(
  personId: string,
  role: ParticipantRole,
  ringState: RingState,
): CallParticipant {
  return {
    personId,
    role,
    ringState,
    firstJoinedAtMs: null,
    lastLeftAtMs: null,
    secondsInCall: 0,
    sessions: {},
  };
}

/** True while at least one device session for this person is open in LiveKit. */
export function isParticipantConnected(participant: CallParticipant): boolean {
  return Object.values(participant.sessions).some(
    (session) => session.joinedAtMs !== null && session.leftAtMs === null,
  );
}

/**
 * Computes total seconds present by merging closed intervals across all device sessions,
 * so overlapping connections from two devices are never double-counted.
 */
function computeSecondsInCall(sessions: Readonly<Record<string, DeviceSession>>): number {
  const intervals: ClosedInterval[] = [];
  for (const session of Object.values(sessions)) {
    if (session.joinedAtMs !== null && session.leftAtMs !== null && session.leftAtMs >= session.joinedAtMs) {
      intervals.push({ startMs: session.joinedAtMs, endMs: session.leftAtMs });
    }
  }
  if (intervals.length === 0) {
    return 0;
  }
  intervals.sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);
  let totalMs = 0;
  let current = intervals[0];
  if (current === undefined) {
    return 0;
  }
  for (let index = 1; index < intervals.length; index += 1) {
    const next = intervals[index];
    if (next === undefined) {
      continue;
    }
    if (next.startMs <= current.endMs) {
      current = { startMs: current.startMs, endMs: Math.max(current.endMs, next.endMs) };
    } else {
      totalMs += current.endMs - current.startMs;
      current = next;
    }
  }
  totalMs += current.endMs - current.startMs;
  return Math.floor(totalMs / 1_000);
}

export interface SessionJoinUpdate {
  readonly changed: boolean;
  readonly alreadyClosed: boolean;
  readonly participant: CallParticipant;
}

/**
 * Records a LiveKit `participant_joined` event for one device session.
 * If the matching `participant_left` arrived out of order first, the session stays closed
 * so the person is never left stuck in a connected state.
 */
export function recordSessionJoined(
  participant: CallParticipant,
  sessionId: string,
  atMs: number,
): SessionJoinUpdate {
  const existing = participant.sessions[sessionId];
  if (existing !== undefined && existing.joinedAtMs !== null) {
    return { changed: false, alreadyClosed: existing.leftAtMs !== null, participant };
  }
  const alreadyClosed = existing?.leftAtMs !== null && existing !== undefined;
  const leftAtMs = existing?.leftAtMs === undefined ? null : existing.leftAtMs;
  const clampedLeftAtMs = leftAtMs === null ? null : Math.max(leftAtMs, atMs);
  const updatedSession: DeviceSession = {
    sessionId,
    joinedAtMs: atMs,
    leftAtMs: clampedLeftAtMs,
  };
  const sessions: Readonly<Record<string, DeviceSession>> = {
    ...participant.sessions,
    [sessionId]: updatedSession,
  };
  const firstJoinedAtMs =
    participant.firstJoinedAtMs === null ? atMs : Math.min(participant.firstJoinedAtMs, atMs);
  const ringState: RingState = participant.ringState === "ringing" ? "answered" : participant.ringState;
  const updated: CallParticipant = {
    ...participant,
    ringState,
    firstJoinedAtMs,
    secondsInCall: computeSecondsInCall(sessions),
    sessions,
  };
  return { changed: true, alreadyClosed, participant: updated };
}

export interface SessionLeaveUpdate {
  readonly changed: boolean;
  readonly closedOpenSession: boolean;
  readonly participant: CallParticipant;
}

/**
 * Records a LiveKit `participant_left` event for one device session.
 * Ignores leaves older than the session's join timestamp and records a tombstone when a leave
 * arrives before its join so the later join cannot leave the session open.
 */
export function recordSessionLeft(
  participant: CallParticipant,
  sessionId: string,
  atMs: number,
): SessionLeaveUpdate {
  const existing = participant.sessions[sessionId];
  if (existing !== undefined && existing.leftAtMs !== null) {
    return { changed: false, closedOpenSession: false, participant };
  }
  if (existing !== undefined && existing.joinedAtMs !== null && atMs < existing.joinedAtMs) {
    return { changed: false, closedOpenSession: false, participant };
  }
  const closedOpenSession = existing !== undefined && existing.joinedAtMs !== null;
  const updatedSession: DeviceSession = {
    sessionId,
    joinedAtMs: existing?.joinedAtMs ?? null,
    leftAtMs: atMs,
  };
  const sessions: Readonly<Record<string, DeviceSession>> = {
    ...participant.sessions,
    [sessionId]: updatedSession,
  };
  const lastLeftAtMs = participant.lastLeftAtMs === null ? atMs : Math.max(participant.lastLeftAtMs, atMs);
  const updated: CallParticipant = {
    ...participant,
    lastLeftAtMs,
    secondsInCall: computeSecondsInCall(sessions),
    sessions,
  };
  return { changed: true, closedOpenSession, participant: updated };
}

/** Closes every open device session on a participant when a call finishes. */
export function closeAllOpenSessions(
  participant: CallParticipant,
  atMs: number,
  ringFallback: RingState | null,
): CallParticipant {
  let changed = false;
  const nextSessions: Record<string, DeviceSession> = {};
  let lastLeftAtMs = participant.lastLeftAtMs;

  for (const [sessionId, session] of Object.entries(participant.sessions)) {
    if (session.joinedAtMs !== null && session.leftAtMs === null) {
      const closedAt = Math.max(session.joinedAtMs, atMs);
      nextSessions[sessionId] = { ...session, leftAtMs: closedAt };
      lastLeftAtMs = lastLeftAtMs === null ? closedAt : Math.max(lastLeftAtMs, closedAt);
      changed = true;
    } else {
      nextSessions[sessionId] = session;
    }
  }

  const nextRingState =
    ringFallback !== null && participant.ringState === "ringing" ? ringFallback : participant.ringState;
  if (!changed && nextRingState === participant.ringState) {
    return participant;
  }

  return {
    ...participant,
    ringState: nextRingState,
    lastLeftAtMs,
    secondsInCall: computeSecondsInCall(nextSessions),
    sessions: nextSessions,
  };
}

/** Number of distinct people currently connected on at least one device. */
export function countConnectedParticipants(participants: Readonly<Record<string, CallParticipant>>): number {
  let count = 0;
  for (const participant of Object.values(participants)) {
    if (isParticipantConnected(participant)) {
      count += 1;
    }
  }
  return count;
}

/** Number of distinct people who joined the call at least once. */
export function countEverJoinedParticipants(participants: Readonly<Record<string, CallParticipant>>): number {
  let count = 0;
  for (const participant of Object.values(participants)) {
    if (participant.firstJoinedAtMs !== null) {
      count += 1;
    }
  }
  return count;
}

/**
 * Picks the next host when the current host leaves a multi-party call (WP-41 #55):
 * the connected participant with the earliest `firstJoinedAtMs`, breaking ties by lowest `personId`.
 */
export function pickNextHost(
  participants: Readonly<Record<string, CallParticipant>>,
  excludePersonId: string | null,
): string | null {
  let candidate: CallParticipant | null = null;
  for (const participant of Object.values(participants)) {
    if (participant.personId === excludePersonId) {
      continue;
    }
    if (!isParticipantConnected(participant) || participant.firstJoinedAtMs === null) {
      continue;
    }
    if (candidate === null || isEarlierHostCandidate(participant, candidate)) {
      candidate = participant;
    }
  }
  return candidate?.personId ?? null;
}

function isEarlierHostCandidate(a: CallParticipant, b: CallParticipant): boolean {
  const aJoined = a.firstJoinedAtMs ?? Number.MAX_SAFE_INTEGER;
  const bJoined = b.firstJoinedAtMs ?? Number.MAX_SAFE_INTEGER;
  if (aJoined !== bJoined) {
    return aJoined < bJoined;
  }
  return a.personId < b.personId;
}
