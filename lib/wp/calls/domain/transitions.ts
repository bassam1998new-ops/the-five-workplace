import {
  CallDomainError,
  type ActiveCallStatus,
  type CallKind,
  type CallStatus,
  type TerminalCallStatus,
} from "./types.ts";

/** Protocol ring timeout before an unanswered call becomes missed (SPEC.md section 5a, WP-39 #54). */
export const RING_TIMEOUT_SECONDS = 45;
export const RING_TIMEOUT_MS = RING_TIMEOUT_SECONDS * 1_000;

export const CALL_KINDS: readonly CallKind[] = ["direct", "huddle", "room", "meeting"];

export const CALL_STATUSES: readonly CallStatus[] = [
  "idle",
  "ringing",
  "live",
  "missed",
  "declined",
  "cancelled",
  "ended",
];

const TERMINAL_STATUS_SET: ReadonlySet<CallStatus> = new Set<TerminalCallStatus>([
  "missed",
  "declined",
  "cancelled",
  "ended",
]);

const JOINABLE_STATUS_SET: ReadonlySet<CallStatus> = new Set<ActiveCallStatus>(["idle", "ringing", "live"]);

type TransitionTable = Readonly<Record<CallStatus, readonly CallStatus[]>>;

const RINGING_TRANSITIONS: TransitionTable = {
  idle: [],
  ringing: ["live", "missed", "declined", "cancelled"],
  live: ["ended"],
  missed: [],
  declined: [],
  cancelled: [],
  ended: [],
};

const IDLE_ONLY_TRANSITIONS: TransitionTable = {
  idle: ["live", "cancelled", "ended"],
  ringing: [],
  live: ["ended"],
  missed: [],
  declined: [],
  cancelled: [],
  ended: [],
};

const HUDDLE_TRANSITIONS: TransitionTable = {
  idle: ["live", "cancelled", "ended"],
  ringing: ["live", "missed", "declined", "cancelled"],
  live: ["ended"],
  missed: [],
  declined: [],
  cancelled: [],
  ended: [],
};

const TRANSITIONS_BY_KIND: Readonly<Record<CallKind, TransitionTable>> = {
  direct: RINGING_TRANSITIONS,
  huddle: HUDDLE_TRANSITIONS,
  room: IDLE_ONLY_TRANSITIONS,
  meeting: IDLE_ONLY_TRANSITIONS,
};

/** Whether a call status is terminal and can never transition again. */
export function isTerminalCallStatus(status: CallStatus): status is TerminalCallStatus {
  return TERMINAL_STATUS_SET.has(status);
}

/** Whether a call status still permits issuing a join token. */
export function isJoinableCallStatus(status: CallStatus): status is ActiveCallStatus {
  return JOINABLE_STATUS_SET.has(status);
}

/** Whether moving from `from` to `to` is allowed by SPEC.md section 5a for `kind`. */
export function canTransitionCallStatus(kind: CallKind, from: CallStatus, to: CallStatus): boolean {
  return TRANSITIONS_BY_KIND[kind][from].includes(to);
}

/** Asserts that a status transition is legal for `kind`, or throws `WP_INVALID_TRANSITION`. */
export function assertCallStatusTransition(kind: CallKind, from: CallStatus, to: CallStatus): void {
  if (!canTransitionCallStatus(kind, from, to)) {
    throw new CallDomainError(
      "WP_INVALID_TRANSITION",
      `Cannot transition ${kind} call from ${from} to ${to}.`,
    );
  }
}

/** Deterministic unordered pair key for a 1:1 direct call (`least(a,b):greatest(a,b)`). */
export function buildDirectPairKey(personA: string, personB: string): string {
  if (personA.length === 0 || personB.length === 0) {
    throw new CallDomainError("WP_VALIDATION", "Direct call participants must have non-empty ids.");
  }
  if (personA === personB) {
    throw new CallDomainError("WP_CANNOT_CALL_SELF", "A person cannot start a direct call with themselves.");
  }
  return personA < personB ? `${personA}:${personB}` : `${personB}:${personA}`;
}
