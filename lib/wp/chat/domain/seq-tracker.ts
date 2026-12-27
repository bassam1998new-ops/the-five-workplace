import type { MessageAuthorKind } from "./message";

/** Exponential retry schedule in milliseconds for network send failures (WP-31). */
export const SEND_RETRY_DELAYS_MS = [1_000, 2_000, 4_000, 8_000, 16_000] as const;

type MessageKind = "text" | "voice" | "poll" | "system";
export type SyncTrigger = "subscribed_reconnect" | "window_focus" | "online";
type GapFetchReason = "gap" | SyncTrigger;

export interface ConfirmedMessage {
  readonly id: string;
  readonly channelId: string;
  readonly seq: number;
  readonly clientId: string | null;
  readonly parentId: string | null;
  readonly authorKind: MessageAuthorKind;
  readonly authorPersonId: string | null;
  readonly authorAgentId: string | null;
  readonly body: string;
  readonly kind: MessageKind;
  readonly mentionIds: readonly string[];
  readonly editedAtMs: number | null;
  readonly deletedAtMs: number | null;
  readonly createdAtMs: number;
  readonly attachmentCount: number;
}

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
  | { readonly status: "idle" }
  | { readonly status: "fetching"; readonly afterSeq: number; readonly rerunReason: GapFetchReason | null };

export interface ChannelSeqState {
  readonly channelId: string;
  readonly lastSeq: number;
  readonly confirmedById: ReadonlyMap<string, ConfirmedMessage>;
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
  return { channelId, lastSeq: 0, confirmedById: new Map(), pending: [], sync: { status: "idle" } };
}

const noChange = (state: ChannelSeqState): TrackerTransition => ({ state, effects: [] });

function mergeConfirmedPair(previous: ConfirmedMessage, incoming: ConfirmedMessage): ConfirmedMessage {
  if (previous.deletedAtMs !== null) return previous;
  if (incoming.deletedAtMs !== null) return { ...incoming, body: "", mentionIds: [] };
  if (
    previous.editedAtMs !== null &&
    (incoming.editedAtMs === null || incoming.editedAtMs < previous.editedAtMs)
  ) {
    return previous;
  }
  if (previous.editedAtMs === incoming.editedAtMs && incoming.body.length < previous.body.length) {
    return previous;
  }
  return incoming;
}

function mergeConfirmedBatch(state: ChannelSeqState, incoming: readonly ConfirmedMessage[]) {
  const confirmedById = new Map(state.confirmedById);
  const confirmedClientIds = new Set<string>();
  let maxIncomingSeq = 0;

  for (const message of incoming) {
    if (message.channelId !== state.channelId) continue;
    const existing = confirmedById.get(message.id);
    const merged = existing === undefined ? message : mergeConfirmedPair(existing, message);
    confirmedById.set(merged.id, merged);
    if (merged.clientId !== null) confirmedClientIds.add(merged.clientId);
    if (merged.seq > maxIncomingSeq) maxIncomingSeq = merged.seq;
  }
  const pending =
    confirmedClientIds.size === 0 || state.pending.length === 0
      ? state.pending
      : state.pending.filter((item) => !confirmedClientIds.has(item.clientId));
  return { confirmedById, pending, maxIncomingSeq };
}

function advanceContiguousSeq(confirmedById: ReadonlyMap<string, ConfirmedMessage>, startSeq: number) {
  const presentSeqs = new Set<number>();
  let maxSeq = startSeq;
  for (const message of confirmedById.values()) {
    presentSeqs.add(message.seq);
    if (message.seq > maxSeq) maxSeq = message.seq;
  }
  let lastSeq = startSeq;
  while (presentSeqs.has(lastSeq + 1)) lastSeq += 1;
  return { lastSeq, maxSeq };
}

function startOrQueueFetch(
  state: ChannelSeqState,
  afterSeq: number,
  reason: GapFetchReason,
): TrackerTransition {
  if (state.sync.status === "fetching") {
    return { state: { ...state, sync: { ...state.sync, rerunReason: reason } }, effects: [] };
  }
  return {
    state: { ...state, sync: { status: "fetching", afterSeq, rerunReason: null } },
    effects: [{ kind: "fetch_after", channelId: state.channelId, afterSeq, reason }],
  };
}

function updatePendingDelivery(
  pending: readonly PendingMessage[],
  clientId: string,
  delivery: PendingDelivery,
): readonly PendingMessage[] {
  return pending.map((item) => (item.clientId === clientId ? { ...item, delivery } : item));
}

function hasConfirmedClientId(
  confirmedById: ReadonlyMap<string, ConfirmedMessage>,
  clientId: string,
): boolean {
  for (const message of confirmedById.values()) {
    if (message.clientId === clientId) return true;
  }
  return false;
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
  const { confirmedById, pending, maxIncomingSeq } = mergeConfirmedBatch(state, messages);
  const { lastSeq, maxSeq } = advanceContiguousSeq(confirmedById, Math.max(state.lastSeq, maxIncomingSeq));
  const nextState: ChannelSeqState = { ...state, lastSeq, confirmedById, pending, sync: { status: "idle" } };
  return maxSeq > lastSeq ? startOrQueueFetch(nextState, lastSeq, "gap") : noChange(nextState);
}

/** Merges older history fetched via `before_seq` without moving the forward watermark backwards. */
export function mergeOlderMessages(
  state: ChannelSeqState,
  messages: readonly ConfirmedMessage[],
): TrackerTransition {
  const { confirmedById, pending } = mergeConfirmedBatch(state, messages);
  return noChange({ ...state, confirmedById, pending });
}

/** Handles a live `msg.new` event: deduplicates, resolves pending by `client_id`, and detects gaps. */
export function receiveLiveMessage(state: ChannelSeqState, message: ConfirmedMessage): TrackerTransition {
  if (message.channelId !== state.channelId) return noChange(state);
  const alreadyConfirmed = state.confirmedById.has(message.id);
  const { confirmedById, pending } = mergeConfirmedBatch(state, [message]);
  const { lastSeq, maxSeq } = advanceContiguousSeq(confirmedById, state.lastSeq);
  const nextState: ChannelSeqState = { ...state, lastSeq, confirmedById, pending };
  return alreadyConfirmed || maxSeq <= lastSeq
    ? noChange(nextState)
    : startOrQueueFetch(nextState, lastSeq, "gap");
}

/** Applies a live `msg.edit` event, or triggers gap fill if the edited message is ahead of `lastSeq`. */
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
    return edit.seq > state.lastSeq ? startOrQueueFetch(state, state.lastSeq, "gap") : noChange(state);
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

/** Applies a live `msg.delete` tombstone, or triggers gap fill if the deleted message is ahead of `lastSeq`. */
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
    return deletion.seq > state.lastSeq ? startOrQueueFetch(state, state.lastSeq, "gap") : noChange(state);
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
  page: { readonly messages: readonly ConfirmedMessage[]; readonly hasMore: boolean },
): TrackerTransition {
  const { confirmedById, pending, maxIncomingSeq } = mergeConfirmedBatch(state, page.messages);
  const rerunReason = state.sync.status === "fetching" ? state.sync.rerunReason : null;
  const { lastSeq: contiguousSeq, maxSeq } = advanceContiguousSeq(
    confirmedById,
    Math.max(state.lastSeq, maxIncomingSeq),
  );
  const hasNextPage = page.hasMore && page.messages.length > 0 && maxIncomingSeq > state.lastSeq;
  if (hasNextPage || rerunReason !== null) {
    const afterSeq = hasNextPage ? maxIncomingSeq : contiguousSeq;
    const reason: GapFetchReason = hasNextPage ? "gap" : (rerunReason ?? "gap");
    const sync: SyncState = { status: "fetching", afterSeq, rerunReason: hasNextPage ? rerunReason : null };
    return {
      state: { ...state, lastSeq: afterSeq, confirmedById, pending, sync },
      effects: [{ kind: "fetch_after", channelId: state.channelId, afterSeq, reason }],
    };
  }
  // An authoritative final page started after all known events settles any permanent server gap.
  const settledSeq = page.hasMore ? contiguousSeq : Math.max(contiguousSeq, maxSeq);
  return noChange({ ...state, lastSeq: settledSeq, confirmedById, pending, sync: { status: "idle" } });
}

/** Releases an in-flight gap-fill request after an error so later triggers can retry from `lastSeq`. */
export function failGapFill(state: ChannelSeqState): TrackerTransition {
  return state.sync.status === "idle" ? noChange(state) : noChange({ ...state, sync: { status: "idle" } });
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
