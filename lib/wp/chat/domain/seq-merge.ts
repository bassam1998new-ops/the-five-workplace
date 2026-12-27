import type { MessageAuthorKind } from "./message";

type MessageKind = "text" | "voice" | "poll" | "system";

export type SyncTrigger = "subscribed_reconnect" | "window_focus" | "online";
export type GapFetchReason = "gap" | SyncTrigger;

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

export type PendingMutation =
  | { readonly kind: "delete"; readonly seq: number; readonly deletedAtMs: number }
  | {
      readonly kind: "edit";
      readonly seq: number;
      readonly body: string;
      readonly editedAtMs: number;
      readonly mentionIds: readonly string[] | null;
    };

export function mergePendingMutation(
  previous: PendingMutation | undefined,
  incoming: PendingMutation,
): PendingMutation {
  if (previous === undefined) return incoming;
  if (previous.kind === "delete") return previous;
  if (incoming.kind === "delete") return incoming;
  if (incoming.editedAtMs < previous.editedAtMs) return previous;
  if (incoming.editedAtMs === previous.editedAtMs && incoming.body.length < previous.body.length) {
    return previous;
  }
  return { ...incoming, mentionIds: incoming.mentionIds ?? previous.mentionIds };
}

function applyPendingMutation(message: ConfirmedMessage, mutation: PendingMutation): ConfirmedMessage {
  if (message.deletedAtMs !== null) return { ...message, body: "", mentionIds: [] };
  if (mutation.kind === "delete") {
    return { ...message, body: "", mentionIds: [], deletedAtMs: mutation.deletedAtMs };
  }
  if (message.editedAtMs !== null && mutation.editedAtMs < message.editedAtMs) return message;
  if (message.editedAtMs === mutation.editedAtMs && mutation.body.length < message.body.length) {
    return message;
  }
  return {
    ...message,
    body: mutation.body,
    editedAtMs: mutation.editedAtMs,
    mentionIds: mutation.mentionIds ?? message.mentionIds,
  };
}

export function maxPendingMutationSeq(pendingMutationsById: ReadonlyMap<string, PendingMutation>): number {
  let maxSeq = 0;
  for (const mutation of pendingMutationsById.values()) {
    if (mutation.seq > maxSeq) maxSeq = mutation.seq;
  }
  return maxSeq;
}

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

export function mergeConfirmedBatch<TPending extends { readonly clientId: string }>(
  state: {
    readonly channelId: string;
    readonly confirmedById: ReadonlyMap<string, ConfirmedMessage>;
    readonly pendingMutationsById: ReadonlyMap<string, PendingMutation>;
    readonly pending: readonly TPending[];
  },
  incoming: readonly ConfirmedMessage[],
): {
  readonly confirmedById: Map<string, ConfirmedMessage>;
  readonly pendingMutationsById: Map<string, PendingMutation>;
  readonly pending: readonly TPending[];
  readonly maxIncomingSeq: number;
} {
  const confirmedById = new Map(state.confirmedById);
  const pendingMutationsById = new Map(state.pendingMutationsById);
  const confirmedClientIds = new Set<string>();
  let maxIncomingSeq = 0;

  for (const raw of incoming) {
    if (raw.channelId !== state.channelId) continue;
    const mutation = pendingMutationsById.get(raw.id);
    const message = mutation === undefined ? raw : applyPendingMutation(raw, mutation);
    if (mutation !== undefined) pendingMutationsById.delete(raw.id);
    const existing = confirmedById.get(message.id);
    const merged = existing === undefined ? message : mergeConfirmedPair(existing, message);
    confirmedById.set(merged.id, merged);
    if (merged.clientId !== null) confirmedClientIds.add(merged.clientId);
    if (merged.seq > maxIncomingSeq) maxIncomingSeq = merged.seq;
  }
  const pending =
    confirmedClientIds.size === 0
      ? state.pending
      : state.pending.filter((item) => !confirmedClientIds.has(item.clientId));
  return { confirmedById, pendingMutationsById, pending, maxIncomingSeq };
}

export function advanceContiguousSeq(
  confirmedById: ReadonlyMap<string, ConfirmedMessage>,
  startSeq: number,
): { readonly lastSeq: number; readonly maxSeq: number } {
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

export function selectForwardGapMessages(
  messages: readonly ConfirmedMessage[],
  channelId: string,
  afterSeq: number,
): readonly ConfirmedMessage[] | null {
  const channelMessages = messages.filter((message) => message.channelId === channelId);
  const forwardMessages = channelMessages.filter((message) => message.seq > afterSeq);
  return channelMessages.length > 0 && forwardMessages.length === 0 ? null : forwardMessages;
}

export function hasConfirmedClientId(
  confirmedById: ReadonlyMap<string, ConfirmedMessage>,
  clientId: string,
): boolean {
  for (const message of confirmedById.values()) {
    if (message.clientId === clientId) return true;
  }
  return false;
}

export function nextGapFetchPlan(input: {
  readonly hasMore: boolean;
  readonly forwardCount: number;
  readonly maxIncomingSeq: number;
  readonly contiguousSeq: number;
  readonly highestKnownSeq: number;
  readonly rerunReason: GapFetchReason | null;
}): {
  readonly afterSeq: number;
  readonly reason: GapFetchReason;
  readonly rerunReason: GapFetchReason | null;
} | null {
  if (input.hasMore && input.forwardCount > 0) {
    return {
      afterSeq: Math.max(input.maxIncomingSeq, input.contiguousSeq),
      reason: "gap",
      rerunReason: input.rerunReason,
    };
  }
  if (input.rerunReason === null) return null;
  if (input.rerunReason === "gap" && input.highestKnownSeq <= input.contiguousSeq) return null;
  return { afterSeq: input.contiguousSeq, reason: input.rerunReason, rerunReason: null };
}
