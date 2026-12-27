import { describe, expect, it } from "vitest";
import {
  applyCallAction,
  applyLivekitEvent,
  createCall,
  declineCall,
  endCall,
  isParticipantConnected,
  type CallAction,
} from "../../../../lib/wp/calls/domain/call-state.ts";
import {
  applyLivekitSequence,
  CALLEE,
  CALLER,
  captureDomainErrorCode,
  FOURTH,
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

describe("huddles: idle and multi-invitee ringing flows", () => {
  it("starts an idle huddle by default and becomes live on the first joiner", () => {
    const huddle = startHuddle();
    expect(huddle.state.status).toBe("idle");
    expect(huddle.state.ringExpiresAtMs).toBeNull();

    const joined = applyLivekitEvent(
      huddle.state,
      lkJoin({
        eventId: "h-1",
        roomName: ROOM_HUDDLE,
        personId: CALLER,
        sessionId: "PA_1",
        atMs: T0 + 1_000,
      }),
    );
    expect(joined.state.status).toBe("live");
    expect(joined.state.liveAtMs).toBe(T0 + 1_000);
  });

  it("keeps a multi-invitee huddle ringing until all decline or one answers", () => {
    const initial = startHuddle([CALLEE, THIRD]).state;
    expect(initial.status).toBe("ringing");

    const firstDecline = declineCall(initial, { actorPersonId: CALLEE, atMs: T0 + 2_000 });
    expect(firstDecline.state.status).toBe("ringing");
    expect(firstDecline.state.participants[CALLEE]?.ringState).toBe("declined");

    const allDeclined = declineCall(firstDecline.state, { actorPersonId: THIRD, atMs: T0 + 3_000 });
    expect(allDeclined.state.status).toBe("declined");

    const answered = applyLivekitEvent(
      firstDecline.state,
      lkJoin({
        eventId: "h-ans",
        roomName: ROOM_HUDDLE,
        personId: THIRD,
        sessionId: "PA_3",
        atMs: T0 + 4_000,
      }),
    );
    expect(answered.state.status).toBe("live");
    expect(answered.state.participants[THIRD]?.ringState).toBe("answered");
  });
});

describe("office room calls", () => {
  it("assigns the first joiner as host and emits wp.call.started for room calls", () => {
    const roomStart = createCall({
      id: "room-call",
      orgId: ORG_ID,
      kind: "room",
      sourceId: "room-1",
      livekitRoom: ROOM_OFFICE,
      createdAtMs: T0,
    });
    expect(roomStart.state.status).toBe("idle");
    expect(roomStart.effects).toEqual([]);

    const firstJoin = applyLivekitEvent(
      roomStart.state,
      lkJoin({
        eventId: "r-1",
        roomName: ROOM_OFFICE,
        personId: CALLER,
        sessionId: "PA_1",
        atMs: T0 + 1_000,
      }),
    );
    expect(firstJoin.state.status).toBe("live");
    expect(firstJoin.state.startedBy).toBe(CALLER);
    expect(firstJoin.state.hostId).toBe(CALLER);
    expect(firstJoin.effects).toContainEqual({
      type: "event.call_started",
      callId: "room-call",
      kind: "room",
      sourceId: "room-1",
      startedBy: CALLER,
      invitedPersonIds: [],
    });
  });
});

describe("host promotion on leave", () => {
  it("promotes the earliest joined connected participant on host leave with personId tie-breaking", () => {
    const initial = createCall({
      id: "room-call",
      orgId: ORG_ID,
      kind: "room",
      sourceId: "room-1",
      livekitRoom: ROOM_OFFICE,
      createdAtMs: T0,
    }).state;
    const state = applyLivekitSequence(initial, [
      lkJoin({
        eventId: "r-1",
        roomName: ROOM_OFFICE,
        personId: CALLER,
        sessionId: "PA_1",
        atMs: T0 + 1_000,
      }),
      lkJoin({ eventId: "r-2", roomName: ROOM_OFFICE, personId: THIRD, sessionId: "PA_3", atMs: T0 + 2_000 }),
      lkJoin({
        eventId: "r-3",
        roomName: ROOM_OFFICE,
        personId: FOURTH,
        sessionId: "PA_4",
        atMs: T0 + 2_000,
      }),
    ]);

    const hostLeft = applyLivekitEvent(
      state,
      lkLeave({
        eventId: "r-4",
        roomName: ROOM_OFFICE,
        personId: CALLER,
        sessionId: "PA_1",
        atMs: T0 + 5_000,
      }),
    );
    expect(hostLeft.deleteRoom).toBe(false);
    expect(hostLeft.state.hostId).toBe(FOURTH);
    expect(isParticipantConnected(requireParticipant(hostLeft.state, CALLER))).toBe(false);

    expect(
      captureDomainErrorCode(() =>
        endCall(hostLeft.state, { actorPersonId: THIRD, actorRole: "member", atMs: T0 + 6_000 }),
      ),
    ).toBe("WP_INVALID_TRANSITION");
    const hostEnded = endCall(hostLeft.state, {
      actorPersonId: FOURTH,
      actorRole: "member",
      atMs: T0 + 6_000,
    });
    expect(hostEnded.deleteRoom).toBe(true);
    expect(hostEnded.state.status).toBe("live");

    const adminEnded = endCall(hostLeft.state, {
      actorPersonId: THIRD,
      actorRole: "admin",
      atMs: T0 + 6_500,
    });
    expect(adminEnded.deleteRoom).toBe(true);
  });
});

describe("meetings: idle endings", () => {
  it("handles idle timeout and rejects end_call on idle calls with WP_INVALID_TRANSITION", () => {
    const meeting = createCall({
      id: "mtg-1",
      orgId: ORG_ID,
      kind: "meeting",
      sourceId: "evt-1",
      livekitRoom: ROOM_MEETING,
      startedBy: CALLER,
      createdAtMs: T0,
    }).state;

    const idleTimeout = applyLivekitEvent(meeting, lkFinish("m-idle", T0 + 60_000, ROOM_MEETING));
    expect(idleTimeout.state.status).toBe("ended");
    expect(idleTimeout.state.endReason).toBe("idle_timeout");

    expect(
      captureDomainErrorCode(() =>
        endCall(meeting, { actorPersonId: THIRD, actorRole: "member", atMs: T0 + 5_000 }),
      ),
    ).toBe("WP_INVALID_TRANSITION");
    expect(
      captureDomainErrorCode(() =>
        applyCallAction(meeting, {
          type: "end",
          input: { actorPersonId: CALLER, actorRole: "owner", atMs: T0 + 5_000 },
        }),
      ),
    ).toBe("WP_INVALID_TRANSITION");
  });
});

describe("meetings: reconnect duration", () => {
  it("preserves firstJoinedAtMs and accumulates secondsInCall across reconnects", () => {
    const meeting = createCall({
      id: "mtg-2",
      orgId: ORG_ID,
      kind: "meeting",
      sourceId: "evt-2",
      livekitRoom: ROOM_MEETING,
      startedBy: CALLER,
      createdAtMs: T0,
    }).state;

    const actions: readonly CallAction[] = [
      {
        type: "livekit",
        event: lkJoin({
          eventId: "m-1",
          roomName: ROOM_MEETING,
          personId: CALLEE,
          sessionId: "PA_1",
          atMs: T0 + 10_000,
        }),
      },
      {
        type: "livekit",
        event: lkLeave({
          eventId: "m-2",
          roomName: ROOM_MEETING,
          personId: CALLEE,
          sessionId: "PA_1",
          atMs: T0 + 25_000,
        }),
      },
      {
        type: "livekit",
        event: lkJoin({
          eventId: "m-3",
          roomName: ROOM_MEETING,
          personId: CALLEE,
          sessionId: "PA_2",
          atMs: T0 + 40_000,
        }),
      },
      { type: "livekit", event: lkFinish("m-4", T0 + 70_000, ROOM_MEETING) },
    ];
    let state = meeting;
    for (const action of actions) {
      state = applyCallAction(state, action).state;
    }
    expect(state.status).toBe("ended");
    expect(state.participants[CALLEE]?.firstJoinedAtMs).toBe(T0 + 10_000);
    expect(state.participants[CALLEE]?.secondsInCall).toBe(45);
  });
});
