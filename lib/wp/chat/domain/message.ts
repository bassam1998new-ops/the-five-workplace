export const MAX_MESSAGE_BODY_LENGTH = 8_000;

/** Edit window for a sent message: 24 hours in milliseconds (SPEC.md section 6, WP-31). */
export const MESSAGE_EDIT_WINDOW_MS = 24 * 60 * 60 * 1_000;

export type WorkplaceRole = "owner" | "admin" | "team_lead" | "member" | "guest";

export type MessageAuthorKind = "person" | "dina" | "system" | "agent";

export type MessageChannelContext =
  | { readonly kind: "team"; readonly groupId: string | null }
  | { readonly kind: "public" | "private" | "dm" | "group" | "project" };

export interface MessageActor {
  readonly personId: string;
  readonly role: WorkplaceRole;
  readonly ledGroupIds: readonly string[];
}

export interface MessageEditTarget {
  readonly authorKind: MessageAuthorKind;
  readonly authorPersonId: string | null;
  readonly createdAtMs: number;
  readonly deletedAtMs: number | null;
}

export interface ChatEditSettings {
  readonly editOwn: boolean;
}

export type MessageBodyValidation =
  | { readonly ok: true; readonly length: number; readonly remaining: number }
  | { readonly ok: false; readonly code: "WP_EMPTY_MESSAGE" }
  | {
      readonly ok: false;
      readonly code: "WP_MESSAGE_TOO_LONG";
      readonly length: number;
      readonly remaining: number;
    };

export type EditPermission =
  | { readonly allowed: true; readonly expiresAtMs: number }
  | {
      readonly allowed: false;
      readonly reason: "deleted" | "not_author" | "editing_disabled" | "window_passed";
    };

export type DeletePermission =
  | { readonly allowed: true; readonly byModerator: boolean }
  | { readonly allowed: false; readonly reason: "already_deleted" | "deleting_own_disabled" | "not_allowed" };

export type MessageFormatSpan =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "bold"; readonly text: string }
  | { readonly kind: "code"; readonly text: string; readonly bold?: true };

/** Counts Unicode code points so length rules match Postgres `char_length(body)`. */
export function countMessageCharacters(body: string): number {
  return Array.from(body).length;
}

export function validateMessageBody(input: {
  readonly body: string;
  readonly hasAttachments?: boolean;
}): MessageBodyValidation {
  const length = countMessageCharacters(input.body);
  const remaining = MAX_MESSAGE_BODY_LENGTH - length;
  if (length > MAX_MESSAGE_BODY_LENGTH) {
    return { ok: false, code: "WP_MESSAGE_TOO_LONG", length, remaining };
  }
  if (input.body.trim().length === 0 && input.hasAttachments !== true) {
    return { ok: false, code: "WP_EMPTY_MESSAGE" };
  }
  return { ok: true, length, remaining };
}

function isPersonAuthor(
  message: Pick<MessageEditTarget, "authorKind" | "authorPersonId">,
  personId: string,
): boolean {
  return message.authorKind === "person" && message.authorPersonId === personId;
}

function isChannelModerator(actor: MessageActor, channel: MessageChannelContext): boolean {
  if (actor.role === "owner" || actor.role === "admin") return true;
  return (
    actor.role === "team_lead" &&
    channel.kind === "team" &&
    channel.groupId !== null &&
    actor.ledGroupIds.includes(channel.groupId)
  );
}

/** Matches `workplace.edit_message`: author only, `chat_settings.edit_own`, strictly within 24 hours. */
export function canEditMessage(input: {
  readonly message: MessageEditTarget;
  readonly actor: Pick<MessageActor, "personId">;
  readonly settings: ChatEditSettings;
  readonly nowMs: number;
}): EditPermission {
  const { message, actor, settings, nowMs } = input;
  if (message.deletedAtMs !== null) return { allowed: false, reason: "deleted" };
  if (!isPersonAuthor(message, actor.personId)) return { allowed: false, reason: "not_author" };
  if (!settings.editOwn) return { allowed: false, reason: "editing_disabled" };
  if (nowMs - message.createdAtMs >= MESSAGE_EDIT_WINDOW_MS) {
    return { allowed: false, reason: "window_passed" };
  }
  return { allowed: true, expiresAtMs: message.createdAtMs + MESSAGE_EDIT_WINDOW_MS };
}

/** Matches `workplace.delete_message` and SPEC 4a: author (when `edit_own`), owner/admin any, team lead in own team channel. */
export function canDeleteMessage(input: {
  readonly message: Omit<MessageEditTarget, "createdAtMs">;
  readonly actor: MessageActor;
  readonly channel: MessageChannelContext;
  readonly settings: ChatEditSettings;
}): DeletePermission {
  const { message, actor, channel, settings } = input;
  if (message.deletedAtMs !== null) return { allowed: false, reason: "already_deleted" };
  const author = isPersonAuthor(message, actor.personId);
  if (author && settings.editOwn) return { allowed: true, byModerator: false };
  if (isChannelModerator(actor, channel)) return { allowed: true, byModerator: !author };
  return { allowed: false, reason: author ? "deleting_own_disabled" : "not_allowed" };
}

function pushSpan(spans: MessageFormatSpan[], kind: "text" | "bold", text: string): void {
  if (text.length === 0) return;
  const last = spans.at(-1);
  if (last?.kind === kind) {
    spans[spans.length - 1] = { kind, text: last.text + text };
    return;
  }
  spans.push({ kind, text });
}

function findLineEnd(body: string, from: number): number {
  const newline = body.indexOf("\n", from);
  return newline === -1 ? body.length : newline;
}

function matchCodeSpan(
  body: string,
  index: number,
  lineEnd: number,
): { readonly end: number; readonly text: string } | null {
  const close = body.indexOf("`", index + 1);
  if (close === -1 || close >= lineEnd || close === index + 1) return null;
  return { end: close + 1, text: body.slice(index + 1, close) };
}

function findBoldClose(body: string, contentStart: number, lineEnd: number): number {
  let cursor = contentStart;
  while (cursor + 1 < lineEnd) {
    if (body[cursor] === "`") {
      const codeMatch = matchCodeSpan(body, cursor, lineEnd);
      if (codeMatch !== null) {
        cursor = codeMatch.end;
        continue;
      }
    }
    if (body[cursor] === "*" && body[cursor + 1] === "*") {
      return cursor;
    }
    cursor += 1;
  }
  return -1;
}

function matchBoldSpan(
  body: string,
  index: number,
  lineEnd: number,
): { readonly start: number; readonly close: number; readonly end: number } | null {
  if (body[index + 1] !== "*" || body[index + 2] === "*") return null;
  const start = index + 2;
  const close = findBoldClose(body, start, lineEnd);
  if (close === -1 || body.slice(start, close).trim().length === 0) return null;
  return { start, close, end: close + 2 };
}

function appendBoldContent(body: string, start: number, end: number, spans: MessageFormatSpan[]): void {
  let cursor = start;
  while (cursor < end) {
    if (body[cursor] === "`") {
      const codeMatch = matchCodeSpan(body, cursor, end);
      if (codeMatch !== null) {
        spans.push({ kind: "code", text: codeMatch.text, bold: true });
        cursor = codeMatch.end;
        continue;
      }
    }
    pushSpan(spans, "bold", body[cursor] ?? "");
    cursor += 1;
  }
}

/** Parses the WP-31 inline markdown subset (`**bold**` and `` `code` ``) into safe spans without HTML. */
export function parseMessageFormatting(body: string): readonly MessageFormatSpan[] {
  const spans: MessageFormatSpan[] = [];
  let index = 0;
  let lineEnd = findLineEnd(body, 0);

  while (index < body.length) {
    const ch = body[index];
    if (ch === "\n") {
      pushSpan(spans, "text", "\n");
      index += 1;
      lineEnd = findLineEnd(body, index);
      continue;
    }
    if (ch === "`") {
      const match = matchCodeSpan(body, index, lineEnd);
      if (match !== null) {
        spans.push({ kind: "code", text: match.text });
        index = match.end;
        continue;
      }
    }
    if (ch === "*") {
      const match = matchBoldSpan(body, index, lineEnd);
      if (match !== null) {
        appendBoldContent(body, match.start, match.close, spans);
        index = match.end;
        continue;
      }
    }
    pushSpan(spans, "text", ch ?? "");
    index += 1;
  }

  return spans;
}
