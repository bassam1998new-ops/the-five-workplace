/**
 * Pure domain types for Workplace calls (SPEC.md section 5a, WP-39 #54, WP-41 #55).
 * No framework, database, or media-SDK dependencies belong in this layer.
 */

export type CallKind = "direct" | "huddle" | "room" | "meeting";

export type ActiveCallStatus = "idle" | "ringing" | "live";

export type TerminalCallStatus = "missed" | "declined" | "cancelled" | "ended";

export type CallStatus = ActiveCallStatus | TerminalCallStatus;

type CallEndReason =
  "room_finished" | "ring_timeout" | "declined" | "cancelled" | "idle_timeout" | "media_error";

export type ParticipantRole = "host" | "invitee" | "joiner";

export type RingState = "none" | "ringing" | "answered" | "declined" | "missed" | "cancelled";

export type CallActorRole = "owner" | "admin" | "team_lead" | "member" | "guest";

export type CallEndedOutcome = "completed" | "declined" | "cancelled";

export type CallCancelReason = "cancelled" | "missed" | "media_error";

export type CallErrorCode =
  "WP_INVALID_TRANSITION" | "WP_CALL_NOT_JOINABLE" | "WP_FORBIDDEN" | "WP_CANNOT_CALL_SELF" | "WP_VALIDATION";

/** Domain error raised when a command violates call state or permission invariants. */
export class CallDomainError extends Error {
  override readonly name = "CallDomainError";
  readonly code: CallErrorCode;

  constructor(code: CallErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
  }
}

/**
 * A single LiveKit connection (one device/tab) for a participant, keyed by LiveKit participant SID.
 * Storing `leftAtMs` even when `joinedAtMs` is still `null` keeps out-of-order leaves from
 * stranding a session open when the delayed join arrives later.
 */
export interface DeviceSession {
  readonly sessionId: string;
  readonly joinedAtMs: number | null;
  readonly leftAtMs: number | null;
}

export interface CallParticipant {
  readonly personId: string;
  readonly role: ParticipantRole;
  readonly ringState: RingState;
  readonly firstJoinedAtMs: number | null;
  readonly lastLeftAtMs: number | null;
  readonly secondsInCall: number;
  readonly sessions: Readonly<Record<string, DeviceSession>>;
}

export interface CallState {
  readonly id: string;
  readonly orgId: string;
  readonly kind: CallKind;
  readonly sourceId: string | null;
  readonly pairKey: string | null;
  readonly livekitRoom: string;
  readonly livekitSid: string | null;
  readonly status: CallStatus;
  readonly startedBy: string | null;
  readonly hostId: string | null;
  readonly createdAtMs: number;
  readonly ringExpiresAtMs: number | null;
  readonly liveAtMs: number | null;
  readonly endedAtMs: number | null;
  readonly endReason: CallEndReason | null;
  readonly roomClosedAtMs: number | null;
  readonly peakParticipants: number;
  readonly revision: number;
  readonly participants: Readonly<Record<string, CallParticipant>>;
  readonly seenEventIds: readonly string[];
}

interface CallStartedEventEffect {
  readonly type: "event.call_started";
  readonly callId: string;
  readonly kind: CallKind;
  readonly sourceId: string | null;
  readonly startedBy: string;
  readonly invitedPersonIds: readonly string[];
}

interface CallMissedEventEffect {
  readonly type: "event.call_missed";
  readonly callId: string;
  readonly kind: CallKind;
  readonly callerPersonId: string | null;
  readonly missedPersonIds: readonly string[];
  readonly ringSeconds: number;
}

interface CallEndedEventEffect {
  readonly type: "event.call_ended";
  readonly callId: string;
  readonly kind: CallKind;
  readonly outcome: CallEndedOutcome;
  readonly durationSeconds: number;
  readonly participantCount: number;
}

interface CallRingBroadcastEffect {
  readonly type: "realtime.call_ring";
  readonly callId: string;
  readonly targetPersonIds: readonly string[];
}

interface CallCancelBroadcastEffect {
  readonly type: "realtime.call_cancel";
  readonly callId: string;
  readonly targetPersonIds: readonly string[];
  readonly reason: CallCancelReason;
}

interface CallStateBroadcastEffect {
  readonly type: "realtime.call_state";
  readonly callId: string;
  readonly status: CallStatus;
  readonly revision: number;
}

interface DeleteLivekitRoomEffect {
  readonly type: "media.delete_room";
  readonly roomName: string;
}

export type CallEffect =
  | CallStartedEventEffect
  | CallMissedEventEffect
  | CallEndedEventEffect
  | CallRingBroadcastEffect
  | CallCancelBroadcastEffect
  | CallStateBroadcastEffect
  | DeleteLivekitRoomEffect;

type CallTransitionOutcome = "applied" | "applied_delete_room" | "duplicate" | "ignored";

export interface CallTransitionResult {
  readonly outcome: CallTransitionOutcome;
  readonly state: CallState;
  readonly effects: readonly CallEffect[];
  readonly deleteRoom: boolean;
}

export interface CreateCallInput {
  readonly id: string;
  readonly orgId: string;
  readonly kind: CallKind;
  readonly livekitRoom: string;
  readonly createdAtMs: number;
  readonly sourceId?: string | null;
  readonly startedBy?: string | null;
  readonly inviteeIds?: readonly string[];
  readonly livekitSid?: string | null;
}

export interface JoinCallInput {
  readonly actorPersonId: string;
}

export interface JoinCallDecision {
  readonly joinable: true;
  readonly role: ParticipantRole;
}

export interface DeclineCallInput {
  readonly actorPersonId: string;
  readonly atMs: number;
}

export interface EndCallInput {
  readonly actorPersonId: string;
  readonly actorRole: CallActorRole;
  readonly atMs: number;
}

interface LivekitEventBase {
  readonly eventId: string;
  readonly roomName: string;
  readonly roomSid: string;
  readonly atMs: number;
}

export interface LivekitRoomStartedEvent extends LivekitEventBase {
  readonly type: "room_started";
}

export interface LivekitParticipantJoinedEvent extends LivekitEventBase {
  readonly type: "participant_joined";
  readonly personId: string;
  readonly sessionId: string;
}

export interface LivekitParticipantLeftEvent extends LivekitEventBase {
  readonly type: "participant_left";
  readonly personId: string;
  readonly sessionId: string;
}

export interface LivekitRoomFinishedEvent extends LivekitEventBase {
  readonly type: "room_finished";
}

export type LivekitCallEvent =
  | LivekitRoomStartedEvent
  | LivekitParticipantJoinedEvent
  | LivekitParticipantLeftEvent
  | LivekitRoomFinishedEvent;

export type CallAction =
  | { readonly type: "decline"; readonly input: DeclineCallInput }
  | { readonly type: "end"; readonly input: EndCallInput }
  | { readonly type: "expire_ringing"; readonly atMs: number }
  | { readonly type: "fail_media"; readonly atMs: number }
  | { readonly type: "livekit"; readonly event: LivekitCallEvent };
