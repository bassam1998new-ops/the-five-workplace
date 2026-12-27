import { describe, expect, it } from "vitest";
import {
  SEND_RETRY_DELAYS_MS,
  ackPendingMessage,
  applyLiveDelete,
  applyLiveEdit,
  createChannelSeqState,
  discardPendingMessage,
  enqueuePendingMessage,
  failGapFill,
  failPendingMessage,
  loadInitialMessages,
  mergeOlderMessages,
  receiveGapFillPage,
  receiveLiveMessage,
  requestGapSync,
  retryFailedMessage,
  selectTimeline,
  triggerPendingRetry,
  type ChannelSeqState,
  type ConfirmedMessage,
  type PendingMessageDraft,
  type SyncTrigger,
  type TimelineItem,
  type TrackerEffect,
  type TrackerTransition,
} from "../../../../lib/wp/chat/domain/seq-tracker";

const CHANNEL = "chan-general";

function msg(seq: number, overrides: Partial<ConfirmedMessage> = {}): ConfirmedMessage {
  return {
    id: `msg-${String(seq)}`,
    channelId: CHANNEL,
    seq,
    clientId: null,
    parentId: null,
    authorKind: "person",
    authorPersonId: "daniel",
    authorAgentId: null,
    body: `message ${String(seq)}`,
    kind: "text",
    mentionIds: [],
    editedAtMs: null,
    deletedAtMs: null,
    createdAtMs: 1_000 + seq * 100,
    attachmentCount: 0,
    ...overrides,
  };
}

function draft(clientId: string, body: string, createdAtMs = 5_000): PendingMessageDraft {
  return {
    clientId,
    parentId: null,
    authorPersonId: "sara",
    body,
    mentionIds: [],
    attachmentCount: 0,
    createdAtMs,
  };
}

function msgRange(start: number, end: number): readonly ConfirmedMessage[] {
  return Array.from({ length: end - start + 1 }, (_unused, offset) => msg(start + offset));
}

function seqsOf(state: ChannelSeqState): number[] {
  return selectTimeline(state)
    .filter((item): item is Extract<TimelineItem, { kind: "confirmed" }> => item.kind === "confirmed")
    .map((item) => item.message.seq);
}

describe("in-order, duplicate and out-of-order live messages", () => {
  it("appends in-order messages without requesting a gap fill", () => {
    let transition: TrackerTransition = receiveLiveMessage(createChannelSeqState(CHANNEL), msg(1));
    expect(transition.effects).toEqual([]);
    expect(transition.state.lastSeq).toBe(1);

    transition = receiveLiveMessage(transition.state, msg(2));
    expect(transition.effects).toEqual([]);
    expect(transition.state.lastSeq).toBe(2);
    expect(seqsOf(transition.state)).toEqual([1, 2]);
  });

  it("ignores duplicate msg.new events and preserves full body over shorter preview", () => {
    const full = msg(1, { body: "x".repeat(300) });
    const preview = msg(1, { body: "x".repeat(140) });
    const first = receiveLiveMessage(createChannelSeqState(CHANNEL), full);
    const second = receiveLiveMessage(first.state, preview);

    expect(second.effects).toEqual([]);
    expect(selectTimeline(second.state)).toEqual([{ kind: "confirmed", message: full }]);
  });

  it("ignores events belonging to another channel", () => {
    const initial = loadInitialMessages(createChannelSeqState(CHANNEL), [msg(1)]).state;
    const other = receiveLiveMessage(initial, msg(2, { channelId: "chan-other" }));

    expect(other.effects).toEqual([]);
    expect(seqsOf(other.state)).toEqual([1]);
  });

  it("detects a gap, sorts out-of-order arrivals and advances lastSeq once missing seq arrives", () => {
    const base = loadInitialMessages(createChannelSeqState(CHANNEL), [msg(1)]).state;
    const gapped = receiveLiveMessage(base, msg(3));

    expect(gapped.state.lastSeq).toBe(1);
    expect(seqsOf(gapped.state)).toEqual([1, 3]);
    expect(gapped.effects).toEqual<readonly TrackerEffect[]>([
      { kind: "fetch_after", channelId: CHANNEL, afterSeq: 1, reason: "gap" },
    ]);

    const filled = receiveLiveMessage(gapped.state, msg(2));
    expect(filled.state.lastSeq).toBe(3);
    expect(seqsOf(filled.state)).toEqual([1, 2, 3]);
    expect(filled.effects).toEqual([]);
  });
});

describe("gap fill, reconnect catch-up and history paging", () => {
  it.each<SyncTrigger>(["subscribed_reconnect", "window_focus", "online"])(
    "fetches after lastSeq on %s and pages until hasMore is false",
    (trigger) => {
      const base = loadInitialMessages(createChannelSeqState(CHANNEL), [msg(1), msg(2)]).state;
      const sync = requestGapSync(base, trigger);
      expect(sync.effects).toEqual([
        { kind: "fetch_after", channelId: CHANNEL, afterSeq: 2, reason: trigger },
      ]);

      const page1 = receiveGapFillPage(sync.state, { messages: [msg(3), msg(4)], hasMore: true });
      expect(page1.state.lastSeq).toBe(4);
      expect(page1.effects).toEqual([
        { kind: "fetch_after", channelId: CHANNEL, afterSeq: 4, reason: "gap" },
      ]);

      const page2 = receiveGapFillPage(page1.state, { messages: [msg(5)], hasMore: false });
      expect(page2.state.lastSeq).toBe(5);
      expect(page2.effects).toEqual([]);
      expect(seqsOf(page2.state)).toEqual([1, 2, 3, 4, 5]);
    },
  );

  it("coalesces concurrent sync triggers and runs one follow-up fetch after the first returns", () => {
    const base = loadInitialMessages(createChannelSeqState(CHANNEL), [msg(1)]).state;
    const first = requestGapSync(base, "online");
    const queued = requestGapSync(first.state, "window_focus");
    expect(queued.effects).toEqual([]);

    const afterPage1 = receiveGapFillPage(queued.state, { messages: [msg(2)], hasMore: false });
    expect(afterPage1.effects).toEqual([
      { kind: "fetch_after", channelId: CHANNEL, afterSeq: 2, reason: "window_focus" },
    ]);

    const afterPage2 = receiveGapFillPage(afterPage1.state, { messages: [msg(3)], hasMore: false });
    expect(afterPage2.effects).toEqual([]);
    expect(seqsOf(afterPage2.state)).toEqual([1, 2, 3]);
  });

  it("recovers cleanly when a gap-fill fetch fails and settles permanent server gaps without looping", () => {
    const base = loadInitialMessages(createChannelSeqState(CHANNEL), [msg(1)]).state;
    const gapped = receiveLiveMessage(base, msg(4));
    const failed = failGapFill(gapped.state);
    expect(failed.state.sync).toEqual({ status: "idle" });
    expect(failed.state.lastSeq).toBe(1);

    const retry = requestGapSync(failed.state, "online");
    expect(retry.effects).toEqual([
      { kind: "fetch_after", channelId: CHANNEL, afterSeq: 1, reason: "online" },
    ]);

    const settled = receiveGapFillPage(retry.state, { messages: [msg(3), msg(4)], hasMore: false });
    expect(settled.state.lastSeq).toBe(4);
    expect(settled.effects).toEqual([]);
    expect(seqsOf(settled.state)).toEqual([1, 3, 4]);
  });
});

describe("initial load race, history paging and stale gap-fill pages", () => {
  it("merges older pages without moving lastSeq backwards and reconciles raced live messages on initial load", () => {
    const raced = receiveLiveMessage(createChannelSeqState(CHANNEL), msg(52));
    expect(raced.effects).toEqual([]);
    const loaded = loadInitialMessages(raced.state, [msg(49), msg(50)]);
    expect(loaded.state.lastSeq).toBe(50);
    expect(loaded.effects).toEqual([
      { kind: "fetch_after", channelId: CHANNEL, afterSeq: 50, reason: "gap" },
    ]);

    const older = mergeOlderMessages(loaded.state, [msg(47), msg(48)]);
    expect(older.state.lastSeq).toBe(50);
    expect(seqsOf(older.state)).toEqual([47, 48, 49, 50, 52]);
  });

  it("does not fetch from 0 when a live message precedes the initial page and ignores stale 1..50 responses", () => {
    const live = receiveLiveMessage(createChannelSeqState(CHANNEL), msg(502));
    expect(live.effects).toEqual([]);

    const loaded = loadInitialMessages(live.state, msgRange(451, 500));
    expect(loaded.state.lastSeq).toBe(500);
    expect(loaded.effects).toEqual([
      { kind: "fetch_after", channelId: CHANNEL, afterSeq: 500, reason: "gap" },
    ]);

    const stale = receiveGapFillPage(loaded.state, { messages: msgRange(1, 50), hasMore: true });
    expect(stale.effects).toEqual([]);
    expect(seqsOf(stale.state)).toEqual([...Array.from({ length: 50 }, (_, i) => 451 + i), 502]);

    const filled = receiveGapFillPage(stale.state, {
      messages: [msg(501), msg(502)],
      hasMore: false,
      afterSeq: 500,
    });
    expect(filled.effects).toEqual([]);
    expect(filled.state.lastSeq).toBe(502);
    expect(seqsOf(filled.state)).toEqual(Array.from({ length: 52 }, (_, i) => 451 + i));

    const staleAfterIdle = receiveGapFillPage(filled.state, { messages: msgRange(1, 50), hasMore: true });
    expect(seqsOf(staleAfterIdle.state)).toEqual(Array.from({ length: 52 }, (_, i) => 451 + i));
  });
});

describe("optimistic sends and client_id deduplication", () => {
  it("shows pending immediately and replaces it once via client_id regardless of HTTP vs broadcast order", () => {
    const sent = enqueuePendingMessage(createChannelSeqState(CHANNEL), draft("cid-1", "On my way"));
    expect(sent.effects).toEqual([{ kind: "send_message", channelId: CHANNEL, clientId: "cid-1" }]);
    expect(selectTimeline(sent.state).map((item) => item.kind)).toEqual(["pending"]);

    const broadcastFirst = receiveLiveMessage(sent.state, msg(1, { clientId: "cid-1", body: "On my way" }));
    expect(broadcastFirst.state.pending).toEqual([]);
    const lateAck = ackPendingMessage(broadcastFirst.state, {
      clientId: "cid-1",
      id: "msg-1",
      seq: 1,
      createdAtMs: 1_100,
    });
    expect(seqsOf(lateAck.state)).toEqual([1]);

    const sent2 = enqueuePendingMessage(lateAck.state, draft("cid-2", "Second"));
    const ackFirst = ackPendingMessage(sent2.state, {
      clientId: "cid-2",
      id: "msg-2",
      seq: 2,
      createdAtMs: 1_200,
    });
    expect(ackFirst.state.pending).toEqual([]);
    const lateBroadcast = receiveLiveMessage(ackFirst.state, msg(2, { clientId: "cid-2", body: "Second" }));
    expect(seqsOf(lateBroadcast.state)).toEqual([1, 2]);
  });

  it("cancels stale retry timers once gap-fill confirms the message by client_id", () => {
    const opened = loadInitialMessages(createChannelSeqState(CHANNEL), []).state;
    const sent = enqueuePendingMessage(opened, draft("cid-drop", "Sent before drop")).state;
    const scheduled = failPendingMessage(sent, { clientId: "cid-drop", retryable: true, nowMs: 2_000 }).state;
    const synced = receiveGapFillPage(requestGapSync(scheduled, "online").state, {
      messages: [msg(1, { clientId: "cid-drop", body: "Sent before drop" })],
      hasMore: false,
    }).state;

    expect(synced.pending).toEqual([]);
    const staleTimer = triggerPendingRetry(synced, "cid-drop");
    expect(staleTimer.effects).toEqual([]);
    expect(seqsOf(staleTimer.state)).toEqual([1]);
  });
});

describe("send retry backoff and failure recovery", () => {
  it("retries network failures after 1, 2, 4, 8, 16 s then marks failed with Try again and Delete", () => {
    let state = enqueuePendingMessage(createChannelSeqState(CHANNEL), draft("cid-retry", "Train wifi")).state;

    for (const [index, expectedDelay] of SEND_RETRY_DELAYS_MS.entries()) {
      const failed = failPendingMessage(state, { clientId: "cid-retry", retryable: true, nowMs: 10_000 });
      expect(failed.effects).toEqual([
        {
          kind: "schedule_retry",
          channelId: CHANNEL,
          clientId: "cid-retry",
          attempt: index + 1,
          delayMs: expectedDelay,
        },
      ]);
      const retried = triggerPendingRetry(failed.state, "cid-retry");
      expect(retried.effects).toEqual([{ kind: "send_message", channelId: CHANNEL, clientId: "cid-retry" }]);
      state = retried.state;
    }

    const exhausted = failPendingMessage(state, {
      clientId: "cid-retry",
      retryable: true,
      nowMs: 50_000,
      errorCode: "NETWORK_ERROR",
    });
    expect(exhausted.effects).toEqual([]);
    expect(exhausted.state.pending[0]?.delivery).toEqual({
      status: "failed",
      retryCount: SEND_RETRY_DELAYS_MS.length,
      errorCode: "NETWORK_ERROR",
    });
    expect(exhausted.state.pending[0]?.body).toBe("Train wifi");

    const manual = retryFailedMessage(exhausted.state, "cid-retry");
    expect(manual.effects).toEqual([{ kind: "send_message", channelId: CHANNEL, clientId: "cid-retry" }]);
    expect(manual.state.pending[0]?.delivery).toEqual({ status: "sending", retryCount: 0 });

    const permanent = failPendingMessage(manual.state, {
      clientId: "cid-retry",
      retryable: false,
      nowMs: 60_000,
      errorCode: "WP_CHANNEL_ARCHIVED",
    });
    expect(permanent.effects).toEqual([]);
    expect(permanent.state.pending[0]?.delivery).toEqual({
      status: "failed",
      retryCount: 0,
      errorCode: "WP_CHANNEL_ARCHIVED",
    });
    expect(discardPendingMessage(permanent.state, "cid-retry").state.pending).toEqual([]);
  });
});

describe("live edits and deletes", () => {
  it("applies edits monotonically, keeps tombstones final and triggers gap fill for unseen future seqs", () => {
    const base = loadInitialMessages(createChannelSeqState(CHANNEL), [msg(1, { body: "v1" })]).state;
    const edited = applyLiveEdit(base, {
      id: "msg-1",
      channelId: CHANNEL,
      seq: 1,
      body: "v2",
      editedAtMs: 5_000,
      mentionIds: ["lina"],
    }).state;
    const staleEdit = applyLiveEdit(edited, {
      id: "msg-1",
      channelId: CHANNEL,
      seq: 1,
      body: "older",
      editedAtMs: 4_000,
    }).state;
    expect(staleEdit.confirmedById.get("msg-1")?.body).toBe("v2");

    const deleted = applyLiveDelete(staleEdit, {
      id: "msg-1",
      channelId: CHANNEL,
      seq: 1,
      deletedAtMs: 6_000,
    }).state;
    const editAfterDelete = applyLiveEdit(deleted, {
      id: "msg-1",
      channelId: CHANNEL,
      seq: 1,
      body: "resurrected",
      editedAtMs: 7_000,
    }).state;
    expect(editAfterDelete.confirmedById.get("msg-1")).toMatchObject({
      body: "",
      mentionIds: [],
      deletedAtMs: 6_000,
    });

    const futureEdit = applyLiveEdit(editAfterDelete, {
      id: "msg-9",
      channelId: CHANNEL,
      seq: 9,
      body: "ahead",
      editedAtMs: 8_000,
    });
    expect(futureEdit.effects).toEqual([
      { kind: "fetch_after", channelId: CHANNEL, afterSeq: 1, reason: "gap" },
    ]);
  });
});

describe("live edits and deletes during gap fill", () => {
  it("applies live deletes and edits that arrive during gap fill when the stale page lands", () => {
    const base = loadInitialMessages(createChannelSeqState(CHANNEL), msgRange(1, 5)).state;
    const gapped = receiveLiveMessage(base, msg(9));
    expect(gapped.effects).toEqual([{ kind: "fetch_after", channelId: CHANNEL, afterSeq: 5, reason: "gap" }]);

    const afterDelete = applyLiveDelete(gapped.state, {
      id: "msg-7",
      channelId: CHANNEL,
      seq: 7,
      deletedAtMs: 9_000,
    }).state;
    const afterEdit = applyLiveEdit(afterDelete, {
      id: "msg-8",
      channelId: CHANNEL,
      seq: 8,
      body: "edited 8",
      editedAtMs: 9_500,
      mentionIds: ["sara"],
    }).state;
    const afterStaleEdit = applyLiveEdit(afterEdit, {
      id: "msg-8",
      channelId: CHANNEL,
      seq: 8,
      body: "stale 8",
      editedAtMs: 9_000,
    }).state;

    const filled = receiveGapFillPage(afterStaleEdit, {
      messages: [msg(6), msg(7, { body: "old 7" }), msg(8, { body: "old 8" }), msg(9)],
      hasMore: false,
    });

    expect(filled.effects).toEqual([]);
    expect(filled.state.lastSeq).toBe(9);
    expect(seqsOf(filled.state)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(filled.state.confirmedById.get("msg-7")).toMatchObject({
      body: "",
      mentionIds: [],
      deletedAtMs: 9_000,
    });
    expect(filled.state.confirmedById.get("msg-8")).toMatchObject({
      body: "edited 8",
      editedAtMs: 9_500,
      mentionIds: ["sara"],
    });
  });
});

describe("multi-client convergence", () => {
  it("converges three clients to the exact same ordered list despite drops, duplicates and shuffling", () => {
    const m1 = msg(1, { clientId: "c1", body: "one" });
    const m2 = msg(2, { clientId: "c2", body: "two" });
    const m3 = msg(3, { clientId: "c3", body: "three" });
    const m4 = msg(4, { clientId: "c4", body: "four" });
    const canonical = [m1, m2, m3, m4];
    const opened = loadInitialMessages(createChannelSeqState(CHANNEL), []).state;

    let senderA = enqueuePendingMessage(opened, draft("c1", "one")).state;
    senderA = enqueuePendingMessage(senderA, draft("c3", "three")).state;
    senderA = ackPendingMessage(senderA, { clientId: "c3", id: "msg-3", seq: 3, createdAtMs: 1_300 }).state;
    senderA = receiveGapFillPage(senderA, { messages: canonical, hasMore: false }).state;

    let wifiDropB = receiveLiveMessage(opened, m1).state;
    wifiDropB = requestGapSync(wifiDropB, "online").state;
    wifiDropB = receiveGapFillPage(wifiDropB, { messages: [m2, m3], hasMore: true }).state;
    wifiDropB = receiveGapFillPage(wifiDropB, { messages: [m4], hasMore: false }).state;

    let shuffledC = opened;
    for (const item of [m4, m2, m4, m1, m3, m2]) {
      shuffledC = receiveLiveMessage(shuffledC, item).state;
    }

    const expected = canonical.map((item) => ({ kind: "confirmed", message: item }));
    expect(selectTimeline(senderA)).toEqual(expected);
    expect(selectTimeline(wifiDropB)).toEqual(expected);
    expect(selectTimeline(shuffledC)).toEqual(expected);
  });
});
