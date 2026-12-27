import { describe, expect, it } from "vitest";
import {
  applyLivekitEvent,
  createCall,
  declineCall,
  endCall,
  expireRingingCall,
  failCallMedia,
  isParticipantConnected,
  type CallState,
} from "../../../../lib/wp/calls/domain/call-state.ts";
import {
  applyLivekitSequence,
  CALLEE,
  CALLER,
  captureDomainErrorCode,
  lkFinish,
  lkJoin,
  lkLeave,
  ORG_ID,
  requireParticipant,
  ROOM_HUDDLE,
  ROOM_MEETING,
  ROOM_OFFICE,
  startHuddle,
  T0,
  THIRD,
} from "./helpers.ts";

function startLiveHuddleWithOneRinging(): CallState {
  const initial = startHuddle([CALLEE, THIRD]).state;
  return applyLivekitSequence(initial, [
    lkJoin({
      eventId: "hl-c",
      roomName: ROOM_HUDDLE,
      personId: CALLER,
      sessionId: "PA_1",
      atMs: T0 + 1_000,
    }),
    lkJoin({
      eventId: "hl-p",
      roomName: ROOM_HUDDLE,
      personId: CALLEE,
      sessionId: "PA_2",
      atMs: T0 + 5_000,
    }),
  ]);
}

describe("huddle partial answer: 45s expiry on unanswered invitee", () => {
  it("expires the unanswered invitee at 45s as missed without touching the live call", () => {
    const live = startLiveHuddleWithOneRinging();
    expect(live.status).toBe("live");
    expect(live.ringExpiresAtMs).toBe(T0 + 45_000);
    expect(live.participants[THIRD]?.ringState).toBe("ringing");
    expect(expireRingingCall(live, T0 + 44_999).outcome).toBe("ignored");

    const timedOut = expireRingingCall(live, T0 + 45_000);
    expect(timedOut.outcome).toBe("applied");
    expect(timedOut.deleteRoom).toBe(false);
    expect(timedOut.state.status).toBe("live");
    expect(timedOut.state.ringExpiresAtMs).toBeNull();
    expect(timedOut.state.endedAtMs).toBeNull();
    expect(timedOut.state.participants[THIRD]?.ringState).toBe("missed");
    expect(isParticipantConnected(requireParticipant(timedOut.state, CALLER))).toBe(true);
    expect(isParticipantConnected(requireParticipant(timedOut.state, CALLEE))).toBe(true);
    expect(timedOut.effects).toContainEqual({
      type: "realtime.call_cancel",
      callId: "call-2",
      targetPersonIds: [THIRD],
      reason: "missed",
    });
    expect(timedOut.effects).toContainEqual({
      type: "event.call_missed",
      callId: "call-2",
      kind: "huddle",
      callerPersonId: CALLER,
      missedPersonIds: [THIRD],
      ringSeconds: 45,
    });
    expect(expireRingingCall(timedOut.state, T0 + 50_000).outcome).toBe("ignored");
  });
});

describe("huddle partial answer: ending before 45s or settling late", () => {
  it("cancels the lingering ring when the live call ends or fails before 45s, and clears expiry on decline or join", () => {
    const live = startLiveHuddleWithOneRinging();

    const endedEarly = applyLivekitEvent(live, lkFinish("hl-end", T0 + 20_000, ROOM_HUDDLE));
    expect(endedEarly.state.status).toBe("ended");
    expect(endedEarly.state.participants[THIRD]?.ringState).toBe("cancelled");
    expect(endedEarly.effects).toContainEqual({
      type: "realtime.call_cancel",
      callId: "call-2",
      targetPersonIds: [THIRD],
      reason: "cancelled",
    });

    const failedEarly = failCallMedia(live, T0 + 15_000);
    expect(failedEarly.state.status).toBe("ended");
    expect(failedEarly.state.participants[THIRD]?.ringState).toBe("cancelled");
    expect(failedEarly.effects).toContainEqual({
      type: "realtime.call_cancel",
      callId: "call-2",
      targetPersonIds: [THIRD],
      reason: "media_error",
    });

    const declinedLive = declineCall(live, { actorPersonId: THIRD, atMs: T0 + 10_000 });
    expect(declinedLive.state.status).toBe("live");
    expect(declinedLive.state.ringExpiresAtMs).toBeNull();

    const answeredLate = applyLivekitEvent(
      live,
      lkJoin({
        eventId: "hl-t",
        roomName: ROOM_HUDDLE,
        personId: THIRD,
        sessionId: "PA_3",
        atMs: T0 + 10_000,
      }),
    );
    expect(answeredLate.state.ringExpiresAtMs).toBeNull();
    expect(answeredLate.state.participants[THIRD]?.ringState).toBe("answered");
  });
});

describe("out-of-order first participant in unstarted room or meeting", () => {
  it.each([
    { id: "room-ooo", kind: "room" as const, sourceId: "room-1", roomName: ROOM_OFFICE, personId: CALLER },
    {
      id: "mtg-ooo",
      kind: "meeting" as const,
      sourceId: "evt-ooo",
      roomName: ROOM_MEETING,
      personId: THIRD,
    },
  ])(
    "sets starter, host, and emits wp.call.started for $kind when left arrives before joined",
    ({ id, kind, sourceId, roomName, personId }) => {
      const initial = createCall({
        id,
        orgId: ORG_ID,
        kind,
        sourceId,
        livekitRoom: roomName,
        createdAtMs: T0,
      }).state;
      const leftFirst = applyLivekitEvent(
        initial,
        lkLeave({ eventId: `${id}-l`, roomName, personId, sessionId: "PA_1", atMs: T0 + 8_000 }),
      );
      expect(leftFirst.state.status).toBe("idle");
      expect(leftFirst.state.startedBy).toBeNull();

      const joinedSecond = applyLivekitEvent(
        leftFirst.state,
        lkJoin({ eventId: `${id}-j`, roomName, personId, sessionId: "PA_1", atMs: T0 + 2_000 }),
      );
      expect(joinedSecond.state.status).toBe("live");
      expect(joinedSecond.state.startedBy).toBe(personId);
      expect(joinedSecond.state.hostId).toBe(personId);
      expect(joinedSecond.state.participants[personId]?.role).toBe("host");
      expect(joinedSecond.state.participants[personId]?.secondsInCall).toBe(6);
      expect(isParticipantConnected(requireParticipant(joinedSecond.state, personId))).toBe(false);
      expect(joinedSecond.effects).toContainEqual({
        type: "event.call_started",
        callId: id,
        kind,
        sourceId,
        startedBy: personId,
        invitedPersonIds: [],
      });
    },
  );
});

describe("end_call transition errors (WP-39 #54)", () => {
  it("raises WP_INVALID_TRANSITION for unauthorized actors on live calls and any end_call on idle calls", () => {
    const idleHuddle = startHuddle().state;
    const idleRoom = createCall({
      id: "idle-room",
      orgId: ORG_ID,
      kind: "room",
      sourceId: "room-1",
      livekitRoom: ROOM_OFFICE,
      createdAtMs: T0,
    }).state;
    const idleMeeting = createCall({
      id: "idle-mtg",
      orgId: ORG_ID,
      kind: "meeting",
      sourceId: "evt-1",
      livekitRoom: ROOM_MEETING,
      startedBy: CALLER,
      createdAtMs: T0,
    }).state;

    for (const idle of [idleHuddle, idleRoom, idleMeeting]) {
      expect(
        captureDomainErrorCode(() =>
          endCall(idle, { actorPersonId: CALLER, actorRole: "owner", atMs: T0 + 5_000 }),
        ),
      ).toBe("WP_INVALID_TRANSITION");
    }

    const liveHuddle = startLiveHuddleWithOneRinging();
    expect(
      captureDomainErrorCode(() =>
        endCall(liveHuddle, { actorPersonId: CALLEE, actorRole: "member", atMs: T0 + 8_000 }),
      ),
    ).toBe("WP_INVALID_TRANSITION");
  });
});
