import { describe, expect, it } from "vitest";
import {
  MAX_MESSAGE_BODY_LENGTH,
  MESSAGE_EDIT_WINDOW_MS,
  canDeleteMessage,
  canEditMessage,
  countMessageCharacters,
  parseMessageFormatting,
  validateMessageBody,
  type ChatEditSettings,
  type DeletePermission,
  type EditPermission,
  type MessageActor,
  type MessageBodyValidation,
  type MessageChannelContext,
  type MessageEditTarget,
  type MessageFormatSpan,
  type WorkplaceRole,
} from "../../../../lib/wp/chat/domain/message";

const CREATED_AT = 1_700_000_000_000;
const EXPIRES_AT = CREATED_AT + MESSAGE_EDIT_WINDOW_MS;
const EDIT_ON: ChatEditSettings = { editOwn: true };
const EDIT_OFF: ChatEditSettings = { editOwn: false };
const GENERAL: MessageChannelContext = { kind: "public" };
const DESIGN_TEAM: MessageChannelContext = { kind: "team", groupId: "grp-design" };
const ENG_TEAM: MessageChannelContext = { kind: "team", groupId: "grp-eng" };
const UNLINKED_TEAM: MessageChannelContext = { kind: "team", groupId: null };

const actor = (personId: string, role: WorkplaceRole, led: readonly string[] = []): MessageActor => ({
  personId,
  role,
  ledGroupIds: led,
});

const msgOf = (overrides: Partial<MessageEditTarget> = {}): MessageEditTarget => ({
  authorKind: "person",
  authorPersonId: "sara",
  createdAtMs: CREATED_AT,
  deletedAtMs: null,
  ...overrides,
});

const txt = (text: string): MessageFormatSpan => ({ kind: "text", text });
const bold = (text: string): MessageFormatSpan => ({ kind: "bold", text });
const code = (text: string): MessageFormatSpan => ({ kind: "code", text });
const boldCode = (text: string): MessageFormatSpan => ({ kind: "code", text, bold: true });
const canEdit: EditPermission = { allowed: true, expiresAtMs: EXPIRES_AT };
const editDenied = (reason: Extract<EditPermission, { allowed: false }>["reason"]): EditPermission => ({
  allowed: false,
  reason,
});
const delOk = (byModerator: boolean): DeletePermission => ({ allowed: true, byModerator });
const delNo = (reason: Extract<DeletePermission, { allowed: false }>["reason"]): DeletePermission => ({
  allowed: false,
  reason,
});

const EDIT_CASES: readonly [string, MessageEditTarget, string, ChatEditSettings, number, EditPermission][] = [
  ["author right after sending", msgOf(), "sara", EDIT_ON, CREATED_AT, canEdit],
  ["author 1 ms before 24 h", msgOf(), "sara", EDIT_ON, EXPIRES_AT - 1, canEdit],
  ["author at exact 24 h", msgOf(), "sara", EDIT_ON, EXPIRES_AT, editDenied("window_passed")],
  ["author after 24 h", msgOf(), "sara", EDIT_ON, EXPIRES_AT + 60_000, editDenied("window_passed")],
  [
    "author when edit_own is off",
    msgOf(),
    "sara",
    EDIT_OFF,
    CREATED_AT + 1_000,
    editDenied("editing_disabled"),
  ],
  ["another person (owner/admin)", msgOf(), "omar", EDIT_ON, CREATED_AT + 1_000, editDenied("not_author")],
  [
    "Dina message",
    msgOf({ authorKind: "dina", authorPersonId: null }),
    "sara",
    EDIT_ON,
    CREATED_AT + 1_000,
    editDenied("not_author"),
  ],
  [
    "system message",
    msgOf({ authorKind: "system", authorPersonId: null }),
    "sara",
    EDIT_ON,
    CREATED_AT + 1_000,
    editDenied("not_author"),
  ],
  [
    "agent message",
    msgOf({ authorKind: "agent", authorPersonId: null }),
    "sara",
    EDIT_ON,
    CREATED_AT + 1_000,
    editDenied("not_author"),
  ],
  [
    "deleted message",
    msgOf({ deletedAtMs: CREATED_AT + 500 }),
    "sara",
    EDIT_ON,
    CREATED_AT + 1_000,
    editDenied("deleted"),
  ],
];

const DELETE_CASES: readonly [
  string,
  string,
  MessageActor,
  MessageChannelContext,
  ChatEditSettings,
  DeletePermission,
][] = [
  [
    "author deleting own when edit_own is on",
    "sara",
    actor("sara", "member"),
    GENERAL,
    EDIT_ON,
    delOk(false),
  ],
  ["guest deleting own when edit_own is on", "alex", actor("alex", "guest"), GENERAL, EDIT_ON, delOk(false)],
  [
    "author blocked when edit_own is off",
    "sara",
    actor("sara", "member"),
    GENERAL,
    EDIT_OFF,
    delNo("deleting_own_disabled"),
  ],
  [
    "member refused on another's message",
    "sara",
    actor("daniel", "member"),
    GENERAL,
    EDIT_ON,
    delNo("not_allowed"),
  ],
  [
    "guest refused on another's message",
    "sara",
    actor("alex", "guest"),
    GENERAL,
    EDIT_ON,
    delNo("not_allowed"),
  ],
  ["owner deletes anyone's message anywhere", "sara", actor("omar", "owner"), GENERAL, EDIT_ON, delOk(true)],
  [
    "admin deletes anyone's message anywhere",
    "sara",
    actor("maya", "admin"),
    DESIGN_TEAM,
    EDIT_ON,
    delOk(true),
  ],
  [
    "owner deletes own even when edit_own is off",
    "sara",
    actor("sara", "owner"),
    GENERAL,
    EDIT_OFF,
    delOk(false),
  ],
  [
    "team lead deletes in own team channel",
    "sara",
    actor("lina", "team_lead", ["grp-design"]),
    DESIGN_TEAM,
    EDIT_ON,
    delOk(true),
  ],
  [
    "team lead refused in another team channel",
    "sara",
    actor("lina", "team_lead", ["grp-design"]),
    ENG_TEAM,
    EDIT_ON,
    delNo("not_allowed"),
  ],
  [
    "team lead refused in public channel",
    "sara",
    actor("lina", "team_lead", ["grp-design"]),
    GENERAL,
    EDIT_ON,
    delNo("not_allowed"),
  ],
  [
    "team lead refused when team has no group",
    "sara",
    actor("lina", "team_lead", ["grp-design"]),
    UNLINKED_TEAM,
    EDIT_ON,
    delNo("not_allowed"),
  ],
  [
    "member leading group still needs team_lead role",
    "sara",
    actor("daniel", "member", ["grp-design"]),
    DESIGN_TEAM,
    EDIT_ON,
    delNo("not_allowed"),
  ],
];

const FORMAT_CASES: readonly [string, string, readonly MessageFormatSpan[]][] = [
  ["empty body", "", []],
  ["plain text", "Hello world", [txt("Hello world")]],
  ["bold text", "**important**", [bold("important")]],
  ["code text", "`pnpm test`", [code("pnpm test")]],
  [
    "mixed plain, bold and code",
    "Check **this** and run `pnpm check` today",
    [txt("Check "), bold("this"), txt(" and run "), code("pnpm check"), txt(" today")],
  ],
  [
    "bold markers inside code stay literal",
    "Use `**not bold**` verbatim",
    [txt("Use "), code("**not bold**"), txt(" verbatim")],
  ],
  [
    "code containing ** inside bold does not close bold early",
    "**run `a**b` now**",
    [bold("run "), boldCode("a**b"), bold(" now")],
  ],
  [
    "unclosed bold before code containing ** keeps bold markers literal",
    "**run `a**b` later",
    [txt("**run "), code("a**b"), txt(" later")],
  ],
  ["single asterisk inside bold", "**2 * 3 = 6**", [bold("2 * 3 = 6")]],
  ["single asterisk alone is not bold", "*not bold*", [txt("*not bold*")]],
  ["unclosed markers remain plain text", "**unclosed and `code`", [txt("**unclosed and "), code("code")]],
  ["empty delimiters stay literal", "**** and ``", [txt("**** and ``")]],
  [
    "whitespace-only bold stays literal while space in code is valid",
    "** ** and ` `",
    [txt("** ** and "), code(" ")],
  ],
  [
    "markers never span across newlines",
    "**line 1\nline 2** and `a\nb`",
    [txt("**line 1\nline 2** and `a\nb`")],
  ],
  ["triple asterisks keep outer stars as text", "***hello***", [txt("*"), bold("hello"), txt("*")]],
  [
    "Arabic and RTL text with code",
    "**مرحبا** في `workplace`",
    [bold("مرحبا"), txt(" في "), code("workplace")],
  ],
  ["raw HTML stays unexecuted text", "**<script>** `a & b`", [bold("<script>"), txt(" "), code("a & b")]],
];

const BODY_CASES: readonly [string, { body: string; hasAttachments?: boolean }, MessageBodyValidation][] = [
  ["plain text", { body: "Hello team" }, { ok: true, length: 10, remaining: MAX_MESSAGE_BODY_LENGTH - 10 }],
  ["empty string without attachments", { body: "" }, { ok: false, code: "WP_EMPTY_MESSAGE" }],
  ["whitespace without attachments", { body: "  \n\t \r\n " }, { ok: false, code: "WP_EMPTY_MESSAGE" }],
  [
    "empty body with attachments",
    { body: "", hasAttachments: true },
    { ok: true, length: 0, remaining: MAX_MESSAGE_BODY_LENGTH },
  ],
  [
    "whitespace body with attachments",
    { body: "   ", hasAttachments: true },
    { ok: true, length: 3, remaining: MAX_MESSAGE_BODY_LENGTH - 3 },
  ],
  [
    "exactly 8,000 characters",
    { body: "a".repeat(MAX_MESSAGE_BODY_LENGTH) },
    { ok: true, length: MAX_MESSAGE_BODY_LENGTH, remaining: 0 },
  ],
  [
    "8,001 characters",
    { body: "a".repeat(MAX_MESSAGE_BODY_LENGTH + 1) },
    { ok: false, code: "WP_MESSAGE_TOO_LONG", length: MAX_MESSAGE_BODY_LENGTH + 1, remaining: -1 },
  ],
  [
    "too long even with attachments",
    { body: " ".repeat(MAX_MESSAGE_BODY_LENGTH + 12), hasAttachments: true },
    { ok: false, code: "WP_MESSAGE_TOO_LONG", length: MAX_MESSAGE_BODY_LENGTH + 12, remaining: -12 },
  ],
];

describe("validateMessageBody", () => {
  it.each(BODY_CASES)("handles %s", (_label, input, expected) => {
    expect(validateMessageBody(input)).toEqual(expected);
  });

  it("counts Unicode code points like Postgres char_length", () => {
    const emojis = "👍".repeat(MAX_MESSAGE_BODY_LENGTH);
    expect(countMessageCharacters("👍")).toBe(1);
    expect(validateMessageBody({ body: emojis })).toEqual({
      ok: true,
      length: MAX_MESSAGE_BODY_LENGTH,
      remaining: 0,
    });
    expect(validateMessageBody({ body: `${emojis}👍` })).toEqual({
      ok: false,
      code: "WP_MESSAGE_TOO_LONG",
      length: MAX_MESSAGE_BODY_LENGTH + 1,
      remaining: -1,
    });
  });
});

describe("canEditMessage", () => {
  it.each(EDIT_CASES.map((entry) => ({ label: entry[0], entry })))("evaluates $label", ({ entry }) => {
    const [, message, personId, settings, nowMs, expected] = entry;
    expect(canEditMessage({ message, actor: { personId }, settings, nowMs })).toEqual(expected);
  });
});

describe("canDeleteMessage", () => {
  it.each(DELETE_CASES.map((entry) => ({ label: entry[0], entry })))("$label", ({ entry }) => {
    const [, authorPersonId, acting, channel, settings, expected] = entry;
    expect(
      canDeleteMessage({ message: msgOf({ authorPersonId }), actor: acting, channel, settings }),
    ).toEqual(expected);
  });

  it("refuses deleting an already deleted message and allows moderators to delete non-person messages", () => {
    const omar = actor("omar", "owner");
    const sara = actor("sara", "member");
    expect(
      canDeleteMessage({
        message: msgOf({ deletedAtMs: CREATED_AT + 10 }),
        actor: omar,
        channel: GENERAL,
        settings: EDIT_ON,
      }),
    ).toEqual(delNo("already_deleted"));
    expect(
      canDeleteMessage({
        message: msgOf({ authorKind: "dina", authorPersonId: null }),
        actor: omar,
        channel: GENERAL,
        settings: EDIT_ON,
      }),
    ).toEqual(delOk(true));
    expect(
      canDeleteMessage({
        message: msgOf({ authorKind: "dina", authorPersonId: null }),
        actor: sara,
        channel: GENERAL,
        settings: EDIT_ON,
      }),
    ).toEqual(delNo("not_allowed"));
  });
});

describe("parseMessageFormatting", () => {
  it.each(FORMAT_CASES)("parses %s", (_label, input, expected) => {
    expect(parseMessageFormatting(input)).toEqual(expected);
  });
});
