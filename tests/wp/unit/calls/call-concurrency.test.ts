import { describe, expect, it } from "vitest";
import {
  applyLivekitEvent,
  countConnectedParticipants,
  endCall,
  expireRingingCall,
  isParticipantConnected,
  isTerminalCallStatus,
  type CallAction,
} from "../../../../lib/wp/calls/domain/call-state.ts";
import {
  CALLEE,
  CALLER,
  lkFinish,
  lkJoin,
  lkLeave,
  permute,
  requireParticipant,
  ROOM_DIRECT,
  ROOM_HUDDLE,
  runPermutation,
  startDirect,
  startHuddle,
  T0,
  THIRD,
} from "./helpers.ts";

describe("duplicate webhooks", () => {
  it("deduplicates repeated event ids across active and terminal states", () => {
    const joinEvent = lkJoin({ eventId: "lk-dup-1", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 3_000 });
    const first = applyLivekitEvent(startDirect().state, joinEvent);
    const second = applyLivekitEvent(first.state, joinEvent);
    expect(second.outcome).toBe("duplicate");
    expect(second.state).toBe(first.state);

    const finishEvent = lkFinish("lk-dup-2", T0 + 10_000);
    const ended = applyLivekitEvent(first.state, finishEvent);
    const dupFinish = applyLivekitEvent(ended.state, finishEvent);
    expect(dupFinish.outcome).toBe("duplicate");
    expect(dupFinish.effects).toEqual([]);
  });
});

describe("mismatched and stale webhooks", () => {
  it("ignores wrong rooms, stale room sids, strangers in direct calls, and leaves older than join", () => {
    const started = applyLivekitEvent(startDirect().state, {
      type: "room_started",
      eventId: "ev-start",
      roomName: ROOM_DIRECT,
      roomSid: "RM_CUR",
      atMs: T0 + 500,
    }).state;

    expect(
      applyLivekitEvent(started, lkFinish("ev-wrong-room", T0 + 900, "wp_other_direct_9", "RM_CUR")).outcome,
    ).toBe("ignored");
    expect(applyLivekitEvent(started, lkFinish("ev-old-sid", T0 + 900, ROOM_DIRECT, "RM_OLD")).outcome).toBe(
      "ignored",
    );
    expect(
      applyLivekitEvent(
        started,
        lkJoin({
          eventId: "ev-stranger",
          roomSid: "RM_CUR",
          personId: THIRD,
          sessionId: "PA_X",
          atMs: T0 + 1_000,
        }),
      ).outcome,
    ).toBe("ignored");

    const joined = applyLivekitEvent(
      started,
      lkJoin({
        eventId: "ev-join",
        roomSid: "RM_CUR",
        personId: CALLEE,
        sessionId: "PA_2",
        atMs: T0 + 5_000,
      }),
    ).state;
    const staleLeave = applyLivekitEvent(
      joined,
      lkLeave({
        eventId: "ev-stale",
        roomSid: "RM_CUR",
        personId: CALLEE,
        sessionId: "PA_2",
        atMs: T0 + 4_000,
      }),
    );
    expect(staleLeave.outcome).toBe("ignored");
    expect(isParticipantConnected(requireParticipant(staleLeave.state, CALLEE))).toBe(true);
  });
});

describe("out-of-order webhooks", () => {
  it("handles participant_left arriving before participant_joined without leaving sessions stuck open", () => {
    const huddleLeftFirst = applyLivekitEvent(
      startHuddle().state,
      lkLeave({
        eventId: "h-l",
        roomName: ROOM_HUDDLE,
        personId: THIRD,
        sessionId: "PA_3",
        atMs: T0 + 20_000,
      }),
    );
    expect(huddleLeftFirst.state.status).toBe("idle");
    const huddleJoinedSecond = applyLivekitEvent(
      huddleLeftFirst.state,
      lkJoin({
        eventId: "h-j",
        roomName: ROOM_HUDDLE,
        personId: THIRD,
        sessionId: "PA_3",
        atMs: T0 + 10_000,
      }),
    );
    expect(huddleJoinedSecond.state.status).toBe("live");
    expect(isParticipantConnected(requireParticipant(huddleJoinedSecond.state, THIRD))).toBe(false);
    expect(huddleJoinedSecond.state.participants[THIRD]?.secondsInCall).toBe(10);

    const directLeftFirst = applyLivekitEvent(
      startDirect().state,
      lkLeave({ eventId: "d-l", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 8_000 }),
    ).state;
    const directJoinedSecond = applyLivekitEvent(
      directLeftFirst,
      lkJoin({ eventId: "d-j", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 3_000 }),
    );
    expect(directJoinedSecond.state.status).toBe("live");
    expect(directJoinedSecond.deleteRoom).toBe(true);
    expect(isParticipantConnected(requireParticipant(directJoinedSecond.state, CALLEE))).toBe(false);

    const callerLeftFirst = applyLivekitEvent(
      startDirect().state,
      lkLeave({ eventId: "c-l", personId: CALLER, sessionId: "PA_1", atMs: T0 + 4_000 }),
    ).state;
    const callerJoinedSecond = applyLivekitEvent(
      callerLeftFirst,
      lkJoin({ eventId: "c-j", personId: CALLER, sessionId: "PA_1", atMs: T0 + 1_000 }),
    );
    expect(callerJoinedSecond.state.status).toBe("cancelled");
    expect(callerJoinedSecond.deleteRoom).toBe(true);
  });
});

describe("post-terminal webhooks", () => {
  it("never resurrects a terminal call and tears down an orphaned late joiner room", () => {
    const cancelled = endCall(startDirect().state, {
      actorPersonId: CALLER,
      actorRole: "member",
      atMs: T0 + 5_000,
    }).state;

    const lateJoin = applyLivekitEvent(
      cancelled,
      lkJoin({ eventId: "ev-late", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 5_001 }),
    );
    expect(lateJoin.state.status).toBe("cancelled");
    expect(lateJoin.state.endedAtMs).toBe(T0 + 5_000);
    expect(lateJoin.deleteRoom).toBe(true);

    const roomClosed = applyLivekitEvent(lateJoin.state, lkFinish("ev-closed", T0 + 6_000));
    expect(roomClosed.state.status).toBe("cancelled");
    expect(roomClosed.state.roomClosedAtMs).toBe(T0 + 6_000);
    expect(roomClosed.effects).toEqual([]);
    expect(applyLivekitEvent(roomClosed.state, lkFinish("ev-closed-2", T0 + 6_500)).outcome).toBe("ignored");

    const joinAfterClose = applyLivekitEvent(
      roomClosed.state,
      lkJoin({ eventId: "ev-too-late", personId: CALLEE, sessionId: "PA_3", atMs: T0 + 7_000 }),
    );
    expect(joinAfterClose.outcome).toBe("ignored");
    expect(joinAfterClose.deleteRoom).toBe(false);
  });
});

describe("same-second races", () => {
  it("resolves answer vs hangup and answer vs 45s timeout cleanly in both orders", () => {
    const initial = startDirect().state;
    const atMs = T0 + 10_000;
    const joinAtTen = lkJoin({ eventId: "r-j", personId: CALLEE, sessionId: "PA_2", atMs });

    const hangupFirst = applyLivekitEvent(
      endCall(initial, { actorPersonId: CALLER, actorRole: "member", atMs }).state,
      joinAtTen,
    );
    expect(hangupFirst.state.status).toBe("cancelled");
    expect(hangupFirst.deleteRoom).toBe(true);

    const joinFirst = endCall(applyLivekitEvent(initial, joinAtTen).state, {
      actorPersonId: CALLER,
      actorRole: "member",
      atMs,
    });
    expect(joinFirst.state.status).toBe("live");
    expect(joinFirst.deleteRoom).toBe(true);

    const boundary = T0 + 45_000;
    const joinAtBoundary = lkJoin({ eventId: "b-j", personId: CALLEE, sessionId: "PA_2", atMs: boundary });
    expect(expireRingingCall(applyLivekitEvent(initial, joinAtBoundary).state, boundary).outcome).toBe(
      "ignored",
    );
    const lateAfterTimeout = applyLivekitEvent(expireRingingCall(initial, boundary).state, joinAtBoundary);
    expect(lateAfterTimeout.state.status).toBe("missed");
    expect(lateAfterTimeout.deleteRoom).toBe(true);
  });
});

describe("multi-device participation", () => {
  it("keeps a person connected across two devices and merges overlapping duration", () => {
    let state = startDirect().state;
    state = applyLivekitEvent(
      state,
      lkJoin({ eventId: "c-1", personId: CALLER, sessionId: "PA_C1", atMs: T0 + 1_000 }),
    ).state;
    state = applyLivekitEvent(
      state,
      lkJoin({ eventId: "c-2", personId: CALLER, sessionId: "PA_C2", atMs: T0 + 2_000 }),
    ).state;
    expect(countConnectedParticipants(state.participants)).toBe(1);

    state = applyLivekitEvent(
      state,
      lkLeave({ eventId: "c-3", personId: CALLER, sessionId: "PA_C1", atMs: T0 + 3_000 }),
    ).state;
    expect(state.status).toBe("ringing");

    state = applyLivekitEvent(
      state,
      lkJoin({ eventId: "b-1", personId: CALLEE, sessionId: "PA_B1", atMs: T0 + 10_000 }),
    ).state;
    state = applyLivekitEvent(
      state,
      lkJoin({ eventId: "b-2", personId: CALLEE, sessionId: "PA_B2", atMs: T0 + 15_000 }),
    ).state;
    expect(state.peakParticipants).toBe(2);

    const handoffLeave = applyLivekitEvent(
      state,
      lkLeave({ eventId: "b-3", personId: CALLEE, sessionId: "PA_B1", atMs: T0 + 30_000 }),
    );
    expect(handoffLeave.deleteRoom).toBe(false);
    expect(isParticipantConnected(requireParticipant(handoffLeave.state, CALLEE))).toBe(true);

    const finalLeave = applyLivekitEvent(
      handoffLeave.state,
      lkLeave({ eventId: "b-4", personId: CALLEE, sessionId: "PA_B2", atMs: T0 + 40_000 }),
    );
    expect(finalLeave.deleteRoom).toBe(true);
    expect(finalLeave.state.participants[CALLEE]?.secondsInCall).toBe(30);
  });
});

describe("multi-device host stability", () => {
  it("does not promote another host while the current host still has a second device connected", () => {
    let state = startHuddle().state;
    state = applyLivekitEvent(
      state,
      lkJoin({
        eventId: "h-1",
        roomName: ROOM_HUDDLE,
        personId: CALLER,
        sessionId: "PA_1",
        atMs: T0 + 1_000,
      }),
    ).state;
    state = applyLivekitEvent(
      state,
      lkJoin({ eventId: "h-2", roomName: ROOM_HUDDLE, personId: THIRD, sessionId: "PA_3", atMs: T0 + 2_000 }),
    ).state;
    state = applyLivekitEvent(
      state,
      lkJoin({
        eventId: "h-3",
        roomName: ROOM_HUDDLE,
        personId: CALLER,
        sessionId: "PA_2",
        atMs: T0 + 3_000,
      }),
    ).state;
    state = applyLivekitEvent(
      state,
      lkLeave({
        eventId: "h-4",
        roomName: ROOM_HUDDLE,
        personId: CALLER,
        sessionId: "PA_1",
        atMs: T0 + 3_050,
      }),
    ).state;
    expect(state.hostId).toBe(CALLER);

    state = applyLivekitEvent(
      state,
      lkLeave({
        eventId: "h-5",
        roomName: ROOM_HUDDLE,
        personId: CALLER,
        sessionId: "PA_2",
        atMs: T0 + 6_000,
      }),
    ).state;
    expect(state.hostId).toBe(THIRD);
  });
});

describe("exhaustive permutation invariants under arbitrary event ordering", () => {
  it("never gets stuck, never resurrects, and emits one terminal event across all 120 orderings", () => {
    const actions: readonly CallAction[] = [
      {
        type: "livekit",
        event: lkJoin({ eventId: "p-1", personId: CALLER, sessionId: "PA_1", atMs: T0 + 1_000 }),
      },
      {
        type: "livekit",
        event: lkJoin({ eventId: "p-2", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 5_000 }),
      },
      { type: "end", input: { actorPersonId: CALLER, actorRole: "member", atMs: T0 + 5_000 } },
      { type: "expire_ringing", atMs: T0 + 45_000 },
      { type: "livekit", event: lkFinish("p-5", T0 + 50_000) },
    ];
    const failures: string[] = [];
    const sequences = permute(actions);
    expect(sequences).toHaveLength(120);
    for (const sequence of sequences) {
      const summary = runPermutation(startDirect().state, sequence, "end");
      if (
        summary.violations.length > 0 ||
        summary.terminalEventCount !== 1 ||
        !isTerminalCallStatus(summary.finalStatus) ||
        summary.roomClosedAtMs !== T0 + 50_000
      ) {
        failures.push(JSON.stringify(summary));
      }
    }
    expect(failures).toEqual([]);
  });

  it("holds every invariant when decline races with join, leave, and room_finished across all 24 orderings", () => {
    const actions: readonly CallAction[] = [
      { type: "decline", input: { actorPersonId: CALLEE, atMs: T0 + 4_000 } },
      {
        type: "livekit",
        event: lkJoin({ eventId: "d-1", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 4_000 }),
      },
      {
        type: "livekit",
        event: lkLeave({ eventId: "d-2", personId: CALLEE, sessionId: "PA_2", atMs: T0 + 8_000 }),
      },
      { type: "livekit", event: lkFinish("d-3", T0 + 10_000) },
    ];
    const failures: string[] = [];
    for (const sequence of permute(actions)) {
      const summary = runPermutation(startDirect().state, sequence, "decline");
      if (
        summary.violations.length > 0 ||
        summary.terminalEventCount !== 1 ||
        !isTerminalCallStatus(summary.finalStatus)
      ) {
        failures.push(JSON.stringify(summary));
      }
    }
    expect(failures).toEqual([]);
  });
});
