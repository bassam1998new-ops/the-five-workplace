import {
  advanceContiguousSeq,
  hasConfirmedClientId,
  maxPendingMutationSeq,
  mergeConfirmedBatch,
  mergePendingMutation,
  nextGapFetchPlan,
  selectForwardGapMessages,
  type ConfirmedMessage,
  type GapFetchReason,
  type PendingMutation,
  type SyncTrigger,
} from "./seq-merge";

export type { ConfirmedMessage, SyncTrigger };

/** Exponential retry schedule in milliseconds for network send failures (WP-31). */
export const SEND_RETRY_DELAYS_MS = [1_000, 2_000, 4_000, 8_000, 16_000] as const;

type PendingDelivery =
  | { readonly status: "sending"; readonly retryCount: number }
  | { readonly status: "retry_scheduled"; readonly retryCount: number; readonly nextRetryAtMs: number }
  | { readonly status: "failed"; readonly retryCount: number; readonly errorCode: string | null };

export interface PendingMessageDraft {
  readonly clientId: string;
  readonly parentId: string | null;
  readonly authorPersonId: string;
  readonly body: string;
  readonly mentionIds: readonly string[];
  readonly attachmentCount: number;
  readonly createdAtMs: number;
}

interface PendingMessage extends PendingMessageDraft {
  readonly channelId: string;
  readonly delivery: PendingDelivery;
}

type SyncState =
  | { readonly status: "uninitialized"; readonly deferredTrigger: SyncTrigger | null }
  | { readonly status: "idle" }
  | { readonly status: "fetching"; readonly afterSeq: number; readonly rerunReason: GapFetchReason | null };

export interface ChannelSeqState {
  readonly channelId: string;
  readonly lastSeq: number;
  readonly confirmedById: ReadonlyMap<string, ConfirmedMessage>;
  readonly pendingMutationsById: ReadonlyMap<string, PendingMutation>;
  readonly pending: readonly PendingMessage[];
  readonly sync: SyncState;
}

export type TrackerEffect =
  | {
      readonly kind: "fetch_after";
      readonly channelId: string;
      readonly afterSeq: number;
      readonly reason: GapFetchReason;
    }
  | { readonly kind: "send_message"; readonly channelId: string; readonly clientId: string }
  | {
      readonly kind: "schedule_retry";
      readonly channelId: string;
      readonly clientId: string;
      readonly attempt: number;
      readonly delayMs: number;
    };

export interface TrackerTransition {
  readonly state: ChannelSeqState;
  readonly effects: readonly TrackerEffect[];
}

export type TimelineItem =
  | { readonly kind: "confirmed"; readonly message: ConfirmedMessage }
  | { readonly kind: "pending"; readonly message: PendingMessage };

export function createChannelSeqState(channelId: string): ChannelSeqState {
  return {
    channelId,
    lastSeq: 0,
    confirmedById: new Map(),
    pendingMutationsById: new Map(),
    pending: [],
    sync: { status: "uninitialized", deferredTrigger: null },
  };
}

const noChange = (state: ChannelSeqState): TrackerTransition => ({ state, effects: [] });

function startOrQueueFetch(
  state: ChannelSeqState,
  afterSeq: number,
  reason: GapFetchReason,
): TrackerTransition {
  if (state.sync.status === "uninitialized") {
    if (reason === "gap") return noChange(state);
    return noChange({ ...state, sync: { status: "uninitialized", deferredTrigger: reason } });
  }
  if (state.sync.status === "fetching") {
    const rerunReason = reason === "gap" ? (state.sync.rerunReason ?? "gap") : reason;
    return noChange({ ...state, sync: { ...state.sync, rerunReason } });
  }
  return {
    state: { ...state, sync: { status: "fetching", afterSeq, rerunReason: null } },
    effects: [{ kind: "fetch_after", channelId: state.channelId, afterSeq, reason }],
  };
}

function recordPendingMutation(
  state: ChannelSeqState,
  id: string,
  mutation: PendingMutation,
): TrackerTransition {
  const pendingMutationsById = new Map(state.pendingMutationsById);
  pendingMutationsById.set(id, mergePendingMutation(pendingMutationsById.get(id), mutation));
  const nextState: ChannelSeqState = { ...state, pendingMutationsById };
  return mutation.seq > state.lastSeq
    ? startOrQueueFetch(nextState, state.lastSeq, "gap")
    : noChange(nextState);
}

function updatePendingDelivery(
  pending: readonly PendingMessage[],
  clientId: string,
  delivery: PendingDelivery,
): readonly PendingMessage[] {
  return pending.map((item) => (item.clientId === clientId ? { ...item, delivery } : item));
}

function resendPending(
  state: ChannelSeqState,
  clientId: string,
  expectedStatus: "retry_scheduled" | "failed",
  resetCount: boolean,
): TrackerTransition {
  const target = state.pending.find((item) => item.clientId === clientId);
  if (target?.delivery.status !== expectedStatus) return noChange(state);
  const delivery: PendingDelivery = {
    status: "sending",
    retryCount: resetCount ? 0 : target.delivery.retryCount,
  };
  return {
    state: { ...state, pending: updatePendingDelivery(state.pending, clientId, delivery) },
    effects: [{ kind: "send_message", channelId: state.channelId, clientId }],
  };
}

/** Loads the latest page of messages when opening a channel and reconciles any raced live events. */
export function loadInitialMessages(
  state: ChannelSeqState,
  messages: readonly ConfirmedMessage[],
): TrackerTransition {
  const { confirmedById, pendingMutationsById, pending, maxIncomingSeq } = mergeConfirmedBatch(
    state,
    messages,
  );
  const deferredTrigger = state.sync.status === "uninitialized" ? state.sync.deferredTrigger : null;
  const { lastSeq, maxSeq } = advanceContiguousSeq(confirmedById, Math.max(state.lastSeq, maxIncomingSeq));
  const highestKnownSeq = Math.max(maxSeq, maxPendingMutationSeq(pendingMutationsById));
  const nextState: ChannelSeqState = {
    ...state,
    lastSeq,
    confirmedById,
    pendingMutationsById,
    pending,
    sync: { status: "idle" },
  };
  if (highestKnownSeq > lastSeq) return startOrQueueFetch(nextState, lastSeq, "gap");
  if (deferredTrigger !== null) return startOrQueueFetch(nextState, lastSeq, deferredTrigger);
  return noChange(nextState);
}

/** Merges older history fetched via `before_seq` without moving the forward watermark backwards. */
export function mergeOlderMessages(
  state: ChannelSeqState,
  messages: readonly ConfirmedMessage[],
): TrackerTransition {
  const { confirmedById, pendingMutationsById, pending } = mergeConfirmedBatch(state, messages);
  return noChange({ ...state, confirmedById, pendingMutationsById, pending });
}

/** Handles a live `msg.new` event: deduplicates, resolves pending by `client_id`, and detects gaps. */
export function receiveLiveMessage(state: ChannelSeqState, message: ConfirmedMessage): TrackerTransition {
  if (message.channelId !== state.channelId) return noChange(state);
  const alreadyConfirmed = state.confirmedById.has(message.id);
  const { confirmedById, pendingMutationsById, pending } = mergeConfirmedBatch(state, [message]);
  const { lastSeq, maxSeq } = advanceContiguousSeq(confirmedById, state.lastSeq);
  const nextState: ChannelSeqState = { ...state, lastSeq, confirmedById, pendingMutationsById, pending };
  return alreadyConfirmed || maxSeq <= lastSeq
    ? noChange(nextState)
    : startOrQueueFetch(nextState, lastSeq, "gap");
}

/** Applies a live `msg.edit` event, or buffers it and triggers gap fill if the message has not arrived yet. */
export function applyLiveEdit(
  state: ChannelSeqState,
  edit: {
    readonly id: string;
    readonly channelId: string;
    readonly seq: number;
    readonly body: string;
    readonly editedAtMs: number;
    readonly mentionIds?: readonly string[];
  },
): TrackerTransition {
  if (edit.channelId !== state.channelId) return noChange(state);
  const existing = state.confirmedById.get(edit.id);
  if (existing === undefined) {
    return recordPendingMutation(state, edit.id, {
      kind: "edit",
      seq: edit.seq,
      body: edit.body,
      editedAtMs: edit.editedAtMs,
      mentionIds: edit.mentionIds ?? null,
    });
  }
  if (existing.deletedAtMs !== null) return noChange(state);
  if (existing.editedAtMs !== null && edit.editedAtMs < existing.editedAtMs) return noChange(state);
  const confirmedById = new Map(state.confirmedById);
  confirmedById.set(existing.id, {
    ...existing,
    body: edit.body,
    editedAtMs: edit.editedAtMs,
    mentionIds: edit.mentionIds ?? existing.mentionIds,
  });
  return noChange({ ...state, confirmedById });
}

/** Applies a live `msg.delete` tombstone, or buffers it and triggers gap fill if the message has not arrived yet. */
export function applyLiveDelete(
  state: ChannelSeqState,
  deletion: {
    readonly id: string;
    readonly channelId: string;
    readonly seq: number;
    readonly deletedAtMs: number;
  },
): TrackerTransition {
  if (deletion.channelId !== state.channelId) return noChange(state);
  const existing = state.confirmedById.get(deletion.id);
  if (existing === undefined) {
    return recordPendingMutation(state, deletion.id, {
      kind: "delete",
      seq: deletion.seq,
      deletedAtMs: deletion.deletedAtMs,
    });
  }
  if (existing.deletedAtMs !== null) return noChange(state);
  const confirmedById = new Map(state.confirmedById);
  confirmedById.set(existing.id, {
    ...existing,
    body: "",
    mentionIds: [],
    deletedAtMs: deletion.deletedAtMs,
  });
  return noChange({ ...state, confirmedById });
}

/** Requests a catch-up fetch from `lastSeq` on reconnect, window focus or returning online. */
export function requestGapSync(state: ChannelSeqState, trigger: SyncTrigger): TrackerTransition {
  return startOrQueueFetch(state, state.lastSeq, trigger);
}

/** Applies one `GET /messages?after_seq=` response, continuing until `hasMore` is false. */
export function receiveGapFillPage(
  state: ChannelSeqState,
  page: {
    readonly messages: readonly ConfirmedMessage[];
    readonly hasMore: boolean;
    readonly afterSeq?: number;
  },
): TrackerTransition {
  if (state.sync.status !== "fetching") return noChange(state);
  if (page.afterSeq !== undefined && page.afterSeq !== state.sync.afterSeq) return noChange(state);
  const forwardMessages = selectForwardGapMessages(page.messages, state.channelId, state.sync.afterSeq);
  if (forwardMessages === null) return noChange(state);

  const { confirmedById, pendingMutationsById, pending, maxIncomingSeq } = mergeConfirmedBatch(
    state,
    forwardMessages,
  );
  const { lastSeq: contiguousSeq, maxSeq } = advanceContiguousSeq(
    confirmedById,
    Math.max(state.lastSeq, maxIncomingSeq),
  );
  const highestKnownSeq = Math.max(maxSeq, maxPendingMutationSeq(pendingMutationsById));
  const nextFetch = nextGapFetchPlan({
    hasMore: page.hasMore,
    forwardCount: forwardMessages.length,
    maxIncomingSeq,
    contiguousSeq,
    highestKnownSeq,
    rerunReason: state.sync.rerunReason,
  });
  if (nextFetch !== null) {
    const sync: SyncState = {
      status: "fetching",
      afterSeq: nextFetch.afterSeq,
      rerunReason: nextFetch.rerunReason,
    };
    return {
      state: { ...state, lastSeq: nextFetch.afterSeq, confirmedById, pendingMutationsById, pending, sync },
      effects: [
        {
          kind: "fetch_after",
          channelId: state.channelId,
          afterSeq: nextFetch.afterSeq,
          reason: nextFetch.reason,
        },
      ],
    };
  }
  // An authoritative final page started after all known events settles any permanent server gap.
  const settledSeq = page.hasMore ? contiguousSeq : Math.max(contiguousSeq, highestKnownSeq);
  return noChange({
    ...state,
    lastSeq: settledSeq,
    confirmedById,
    pendingMutationsById,
    pending,
    sync: { status: "idle" },
  });
}

/** Releases an in-flight gap-fill request after an error so later triggers can retry from `lastSeq`. */
export function failGapFill(state: ChannelSeqState): TrackerTransition {
  return state.sync.status !== "fetching"
    ? noChange(state)
    : noChange({ ...state, sync: { status: "idle" } });
}

/** Adds an optimistic message immediately before the server responds and requests sending it. */
export function enqueuePendingMessage(state: ChannelSeqState, draft: PendingMessageDraft): TrackerTransition {
  const duplicatePending = state.pending.some((item) => item.clientId === draft.clientId);
  if (duplicatePending || hasConfirmedClientId(state.confirmedById, draft.clientId)) return noChange(state);
  const pendingMessage: PendingMessage = {
    ...draft,
    channelId: state.channelId,
    delivery: { status: "sending", retryCount: 0 },
  };
  return {
    state: { ...state, pending: [...state.pending, pendingMessage] },
    effects: [{ kind: "send_message", channelId: state.channelId, clientId: draft.clientId }],
  };
}

/** Promotes a pending message to confirmed when the POST response returns before `msg.new`. */
export function ackPendingMessage(
  state: ChannelSeqState,
  ack: { readonly clientId: string; readonly id: string; readonly seq: number; readonly createdAtMs: number },
): TrackerTransition {
  const item = state.pending.find((entry) => entry.clientId === ack.clientId);
  if (item === undefined) return noChange(state);
  return receiveLiveMessage(state, {
    id: ack.id,
    channelId: state.channelId,
    seq: ack.seq,
    clientId: item.clientId,
    parentId: item.parentId,
    authorKind: "person",
    authorPersonId: item.authorPersonId,
    authorAgentId: null,
    body: item.body,
    kind: "text",
    mentionIds: item.mentionIds,
    editedAtMs: null,
    deletedAtMs: null,
    createdAtMs: ack.createdAtMs,
    attachmentCount: item.attachmentCount,
  });
}

/** Schedules exponential backoff on retryable send failures, or marks the row failed after all retries. */
export function failPendingMessage(
  state: ChannelSeqState,
  failure: {
    readonly clientId: string;
    readonly retryable: boolean;
    readonly nowMs: number;
    readonly errorCode?: string | null;
  },
): TrackerTransition {
  const target = state.pending.find((item) => item.clientId === failure.clientId);
  if (target === undefined) return noChange(state);
  const retryCount = target.delivery.retryCount;
  const nextDelay = failure.retryable ? SEND_RETRY_DELAYS_MS[retryCount] : undefined;
  const delivery: PendingDelivery =
    nextDelay === undefined
      ? { status: "failed", retryCount, errorCode: failure.errorCode ?? null }
      : { status: "retry_scheduled", retryCount: retryCount + 1, nextRetryAtMs: failure.nowMs + nextDelay };
  const effects: readonly TrackerEffect[] =
    nextDelay === undefined
      ? []
      : [
          {
            kind: "schedule_retry",
            channelId: state.channelId,
            clientId: failure.clientId,
            attempt: retryCount + 1,
            delayMs: nextDelay,
          },
        ];
  return {
    state: { ...state, pending: updatePendingDelivery(state.pending, failure.clientId, delivery) },
    effects,
  };
}

/** Runs a scheduled automatic retry when its backoff timer elapses, keeping the same `client_id`. */
export function triggerPendingRetry(state: ChannelSeqState, clientId: string): TrackerTransition {
  return resendPending(state, clientId, "retry_scheduled", false);
}

/** Manually retries a failed message ("Try again") with the same `client_id` and body. */
export function retryFailedMessage(state: ChannelSeqState, clientId: string): TrackerTransition {
  return resendPending(state, clientId, "failed", true);
}

/** Deletes an unsent pending/failed message from the local list without touching the server. */
export function discardPendingMessage(state: ChannelSeqState, clientId: string): TrackerTransition {
  if (!state.pending.some((item) => item.clientId === clientId)) return noChange(state);
  return noChange({ ...state, pending: state.pending.filter((item) => item.clientId !== clientId) });
}

/** Returns the deterministic channel timeline: confirmed messages sorted by `seq`, then pending sends. */
export function selectTimeline(state: ChannelSeqState): readonly TimelineItem[] {
  const confirmed: TimelineItem[] = [...state.confirmedById.values()]
    .sort((first, second) => first.seq - second.seq)
    .map((message) => ({ kind: "confirmed", message }));
  const pending: TimelineItem[] = state.pending.map((message) => ({ kind: "pending", message }));
  return [...confirmed, ...pending];
}
