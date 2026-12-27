import { describe, expect, it } from "vitest";
import {
  applyLivekitEvent,
  assertCallStatusTransition,
  buildDirectPairKey,
  CALL_KINDS,
  CALL_STATUSES,
  canJoinCall,
  canTransitionCallStatus,
  countConnectedParticipants,
  createCall,
  declineCall,
  endCall,
  expireRingingCall,
  failCallMedia,
  isJoinableCallStatus,
  isTerminalCallStatus,
  RING_TIMEOUT_MS,
  RING_TIMEOUT_SECONDS,
  type CallKind,
  type CallStatus,
} from "../../../../lib/wp/calls/domain/call-state.ts";
import {
  CALLEE,
  CALLER,
  captureDomainErrorCode,
  lkFinish,
  lkJoin,
  lkLeave,
  ORG_ID,
  ROOM_DIRECT,
  ROOM_MEETING,
  ROOM_OFFICE,
  startDirect,
  startHuddle,
  T0,
  THIRD,
} from "./helpers.ts";

const EXPECTED_ALLOWED: Readonly<Record<CallKind, readonly `${CallStatus}->${CallStatus}`[]>> = {
  direct: ["ringing->live", "ringing->missed", "ringing->declined", "ringing->cancelled", "live->ended"],
  huddle: [
    "idle->live",
    "idle->cancelled",
    "idle->ended",
    "ringing->live",
    "ringing->missed",
    "ringing->declined",
    "ringing->cancelled",
    "live->ended",
  ],
  room: ["idle->live", "idle->cancelled", "idle->ended", "live->ended"],
  meeting: ["idle->live", "idle->cancelled", "idle->ended", "live->ended"],
};

describe("call status transition matrix (SPEC.md 5a)", () => {
  it("matches every allowed edge and throws WP_INVALID_TRANSITION on every forbidden edge", () => {
    const unexpected: string[] = [];
    for (const kind of CALL_KINDS) {
      const allowed = new Set<string>(EXPECTED_ALLOWED[kind]);
      for (const from of CALL_STATUSES) {
        for (const to of CALL_STATUSES) {
          const isAllowed = allowed.has(`${from}->${to}`);
          if (canTransitionCallStatus(kind, from, to) !== isAllowed) {
            unexpected.push(`canTransition(${kind},${from},${to})`);
          }
          const code = captureDomainErrorCode(() => {
            assertCallStatusTransition(kind, from, to);
          });
          const expectedCode = isAllowed ? null : "WP_INVALID_TRANSITION";
          if (code !== expectedCode) {
            unexpected.push(`assert(${kind},${from},${to})=${String(code)}`);
          }
        }
      }
    }
    expect(unexpected).toEqual([]);
  });

  it("classifies terminal and joinable statuses and exposes the 45-second timeout", () => {
    expect(RING_TIMEOUT_SECONDS).toBe(45);
    expect(RING_TIMEOUT_MS).toBe(45_000);
    expect(CALL_STATUSES.filter(isTerminalCallStatus)).toEqual(["missed", "declined", "cancelled", "ended"]);
    expect(CALL_STATUSES.filter(isJoinableCallStatus)).toEqual(["idle", "ringing", "live"]);
  });
});

describe("createCall validation", () => {
  it("creates a direct call in ringing with 45s expiry, pair key, and ring broadcast", () => {
    const res = startDirect();
    expect(res.outcome).toBe("applied");
    expect(res.state.status).toBe("ringing");
    expect(res.state.ringExpiresAtMs).toBe(T0 + 45_000);
    expect(res.state.pairKey).toBe(buildDirectPairKey(CALLEE, CALLER));
    expect(res.state.participants[CALLER]?.ringState).toBe("none");
    expect(res.state.participants[CALLEE]?.ringState).toBe("ringing");
    expect(res.effects).toEqual([
      {
        type: "event.call_started",
        callId: "call-1",
        kind: "direct",
        sourceId: null,
        startedBy: CALLER,
        invitedPersonIds: [CALLEE],
      },
      { type: "realtime.call_ring", callId: "call-1", targetPersonIds: [CALLEE] },
    ]);
  });

  it("rejects self-calls and invalid initial shapes", () => {
    const selfCall = captureDomainErrorCode(() =>
      createCall({
        id: "c",
        orgId: ORG_ID,
        kind: "direct",
        livekitRoom: ROOM_DIRECT,
        startedBy: CALLER,
        inviteeIds: [CALLER],
        createdAtMs: T0,
      }),
    );
    expect(selfCall).toBe("WP_CANNOT_CALL_SELF");
    expect(captureDomainErrorCode(() => buildDirectPairKey(CALLER, CALLER))).toBe("WP_CANNOT_CALL_SELF");
    expect(captureDomainErrorCode(() => buildDirectPairKey("", CALLEE))).toBe("WP_VALIDATION");
    expect(
      captureDomainErrorCode(() =>
        createCall({
          id: "bad-room",
          orgId: ORG_ID,
          kind: "room",
          sourceId: "room-1",
          livekitRoom: ROOM_OFFICE,
          inviteeIds: [CALLEE],
          createdAtMs: T0,
        }),
      ),
    ).toBe("WP_VALIDATION");
  });
});

describe("canJoinCall rules", () => {
  it("checks joinability without mutating state and rejects strangers or terminal calls", () => {
    const call = startDirect().state;
    expect(canJoinCall(call, { actorPersonId: CALLER })).toEqual({ joinable: true, role: "host" });
    expect(canJoinCall(call, { actorPersonId: CALLEE })).toEqual({ joinable: true, role: "invitee" });
    expect(captureDomainErrorCode(() => canJoinCall(call, { actorPersonId: THIRD }))).toBe("WP_FORBIDDEN");

    const missed = expireRingingCall(call, T0 + 45_000).state;
    expect(captureDomainErrorCode(() => canJoinCall(missed, { actorPersonId: CALLEE }))).toBe(
      "WP_CALL_NOT_JOINABLE",
    );
    expect(canJoinCall(startHuddle().state, { actorPersonId: THIRD })).toEqual({
      joinable: true,
      role: "joiner",
    });
  });
});

describe("direct call happy path and decline", () => {
  it("transitions ring -> caller joins (stays ringing) -> callee answers (live) -> leave -> room_finished", () => {
    const callerJoined = applyLivekitEvent(
      startDirect().state,
      lkJoin({ eventId: "ev-1", personId: CALLER, sessionId: "PA_1", atMs: T0 + 1_000 }),
    );
    expect(callerJoined.state.status).toBe("ringing");
    expect(countConnectedParticipants(callerJoined.state.participants)).toBe(1);

    const calleeJoined = applyLivekitEvent(
      callerJoined.state,
      lkJoin({ eventId: "ev-2", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 5_000 }),
    );
    expect(calleeJoined.state.status).toBe("live");
    expect(calleeJoined.state.ringExpiresAtMs).toBeNull();
    expect(calleeJoined.state.participants[CALLEE]?.ringState).toBe("answered");
    expect(calleeJoined.state.peakParticipants).toBe(2);

    const calleeLeft = applyLivekitEvent(
      calleeJoined.state,
      lkLeave({ eventId: "ev-3", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 65_000 }),
    );
    expect(calleeLeft.outcome).toBe("applied_delete_room");
    expect(calleeLeft.deleteRoom).toBe(true);
    expect(calleeLeft.state.status).toBe("live");

    const finished = applyLivekitEvent(calleeLeft.state, lkFinish("ev-4", T0 + 66_000));
    expect(finished.state.status).toBe("ended");
    expect(finished.state.endReason).toBe("room_finished");
    expect(finished.state.participants[CALLER]?.secondsInCall).toBe(65);
    expect(finished.effects).toContainEqual({
      type: "event.call_ended",
      callId: "call-1",
      kind: "direct",
      outcome: "completed",
      durationSeconds: 61,
      participantCount: 2,
    });
  });

  it("declines a direct call and refuses invalid declines", () => {
    const initial = startDirect().state;
    expect(
      captureDomainErrorCode(() => declineCall(initial, { actorPersonId: CALLER, atMs: T0 + 2_000 })),
    ).toBe("WP_INVALID_TRANSITION");

    const declined = declineCall(initial, { actorPersonId: CALLEE, atMs: T0 + 3_000 });
    expect(declined.state.status).toBe("declined");
    expect(declined.state.endReason).toBe("declined");
    expect(declined.deleteRoom).toBe(true);
    expect(declined.effects).toContainEqual({
      type: "event.call_ended",
      callId: "call-1",
      kind: "direct",
      outcome: "declined",
      durationSeconds: 0,
      participantCount: 0,
    });
    expect(
      captureDomainErrorCode(() => declineCall(declined.state, { actorPersonId: CALLEE, atMs: T0 + 4_000 })),
    ).toBe("WP_INVALID_TRANSITION");
  });
});

describe("direct call timeout and media failure", () => {
  it("expires unanswered calls at 45 seconds and never before", () => {
    const initial = startDirect().state;
    expect(expireRingingCall(initial, T0 + 44_999).outcome).toBe("ignored");

    const missed = expireRingingCall(initial, T0 + 45_000);
    expect(missed.state.status).toBe("missed");
    expect(missed.state.endReason).toBe("ring_timeout");
    expect(missed.state.participants[CALLEE]?.ringState).toBe("missed");
    expect(missed.effects).toContainEqual({
      type: "event.call_missed",
      callId: "call-1",
      kind: "direct",
      callerPersonId: CALLER,
      missedPersonIds: [CALLEE],
      ringSeconds: 45,
    });
  });

  it("terminates ringing, idle, and live calls on media failure without mutating terminal calls", () => {
    const ringingFail = failCallMedia(startDirect().state, T0 + 1_000);
    expect(ringingFail.state.status).toBe("cancelled");
    expect(ringingFail.state.endReason).toBe("media_error");
    expect(failCallMedia(ringingFail.state, T0 + 2_000).outcome).toBe("ignored");

    const meeting = createCall({
      id: "call-m",
      orgId: ORG_ID,
      kind: "meeting",
      sourceId: "event-1",
      livekitRoom: ROOM_MEETING,
      createdAtMs: T0,
    }).state;
    const idleFail = failCallMedia(meeting, T0 + 500);
    expect(idleFail.state.status).toBe("ended");
    expect(idleFail.state.endReason).toBe("media_error");
  });
});

describe("direct call cancel and end authorization", () => {
  it("cancels ringing on caller hangup or caller LiveKit leave, and authorizes live end_call", () => {
    const initial = startDirect().state;
    expect(
      captureDomainErrorCode(() =>
        endCall(initial, { actorPersonId: CALLEE, actorRole: "member", atMs: T0 + 2_000 }),
      ),
    ).toBe("WP_INVALID_TRANSITION");

    const cancelled = endCall(initial, { actorPersonId: CALLER, actorRole: "member", atMs: T0 + 2_000 });
    expect(cancelled.state.status).toBe("cancelled");
    expect(cancelled.deleteRoom).toBe(true);
    expect(
      captureDomainErrorCode(() =>
        endCall(cancelled.state, { actorPersonId: CALLER, actorRole: "owner", atMs: T0 + 3_000 }),
      ),
    ).toBe("WP_INVALID_TRANSITION");

    const callerJoined = applyLivekitEvent(
      initial,
      lkJoin({ eventId: "ev-1", personId: CALLER, sessionId: "PA_1", atMs: T0 + 1_000 }),
    ).state;
    const callerLeft = applyLivekitEvent(
      callerJoined,
      lkLeave({ eventId: "ev-2", personId: CALLER, sessionId: "PA_1", atMs: T0 + 4_000 }),
    );
    expect(callerLeft.state.status).toBe("cancelled");

    const live = applyLivekitEvent(
      callerJoined,
      lkJoin({ eventId: "ev-3", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 3_000 }),
    ).state;
    const calleeEnd = endCall(live, { actorPersonId: CALLEE, actorRole: "member", atMs: T0 + 9_000 });
    expect(calleeEnd.state.status).toBe("live");
    expect(calleeEnd.deleteRoom).toBe(true);
    expect(
      captureDomainErrorCode(() =>
        endCall(live, { actorPersonId: THIRD, actorRole: "member", atMs: T0 + 9_000 }),
      ),
    ).toBe("WP_FORBIDDEN");
  });
});
