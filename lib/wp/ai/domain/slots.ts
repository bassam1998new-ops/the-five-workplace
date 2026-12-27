import type { SourceIssue } from "./issues";

type SlotValue = string | number | boolean | null | undefined;
export type SlotValues = Readonly<Record<string, SlotValue>>;

interface SlotToken {
  readonly name: string;
  readonly start: number;
  readonly end: number;
  readonly line: number;
}

export interface SlotScan {
  readonly tokens: readonly SlotToken[];
  readonly issues: readonly SourceIssue[];
}

export interface SlotRules {
  readonly contextSources: readonly string[] | undefined;
  readonly inputFields: readonly string[] | undefined;
  readonly allowTimeSlots: boolean;
}

export interface SlotProblem {
  readonly code: string;
  readonly message: string;
}

export interface FilledText {
  readonly text: string;
  readonly emptySlots: readonly string[];
}

export const CONTEXT_SOURCE_KEYS: readonly string[] = [
  "audio_file",
  "audio_stream",
  "call_info",
  "channel_info",
  "channel_range",
  "chunk_summaries",
  "company_profile",
  "day_plan",
  "dina_rules",
  "due_tasks",
  "input_text",
  "last_meeting_actions",
  "meeting_notes",
  "memory_index",
  "message_batch",
  "office_state",
  "person_profile",
  "person_reach",
  "recall",
  "recall_candidates",
  "refs",
  "report_schema",
  "saved_requests",
  "settings_catalog_for_person",
  "thread_full",
  "thread_history",
  "thread_history_full",
  "thread_summary",
  "transcript_chunk",
  "transcript_window",
  "watch_ask",
  "workflow_answers",
  "workflow_templates",
];

export const PERSON_FIELD_SLOTS: readonly string[] = [
  "person_name",
  "person_role",
  "person_tz",
  "today",
  "now_local",
  "reply_language",
  "talk_tone",
  "talk_length",
];

export const COMPANY_FIELD_SLOTS: readonly string[] = ["company_name", "work_week"];

const TIME_SLOTS: readonly string[] = ["today", "now_local"];
const BARE_NAME = /^[a-z][a-z0-9_]*$/u;
const INPUT_NAME = /^input\.([A-Za-z_][A-Za-z0-9_]*)$/u;

function newlinesBetween(text: string, start: number, end: number): number {
  return text.slice(start, end).split("\n").length - 1;
}

export function scanSlots(text: string, firstLine = 1): SlotScan {
  const tokens: SlotToken[] = [];
  const issues: SourceIssue[] = [];
  let line = firstLine;
  let cursor = 0;
  while (cursor < text.length) {
    const open = text.indexOf("{{", cursor);
    if (open === -1) break;
    line += newlinesBetween(text, cursor, open);
    const newline = text.indexOf("\n", open + 2);
    const close = text.indexOf("}}", open + 2);
    if (close === -1 || (newline !== -1 && close > newline)) {
      issues.push({ line, code: "slot-unclosed", message: "A slot must end with }}." });
      if (newline === -1) break;
      cursor = newline + 1;
      line += 1;
      continue;
    }
    tokens.push({ name: text.slice(open + 2, close), start: open, end: close + 2, line });
    line += newlinesBetween(text, open, close + 2);
    cursor = close + 2;
  }
  return { tokens, issues };
}

export function checkSlotName(name: string, rules: SlotRules): SlotProblem | undefined {
  const inputMatch = INPUT_NAME.exec(name);
  if (inputMatch !== null) {
    const field = inputMatch[1] ?? "";
    if (rules.inputFields !== undefined && !rules.inputFields.includes(field)) {
      return { code: "slot-input", message: `Slot {{${name}}} is not a field of the action's input schema.` };
    }
    return undefined;
  }
  if (!BARE_NAME.test(name)) {
    return {
      code: "slot-syntax",
      message: `Invalid slot "{{${name}}}"; write {{name}} or {{input.field}}.`,
    };
  }
  if (PERSON_FIELD_SLOTS.includes(name)) {
    if (TIME_SLOTS.includes(name) && !rules.allowTimeSlots) {
      return {
        code: "slot-placement",
        message: `Slot {{${name}}} changes every minute; place it in the person block or later.`,
      };
    }
    return missingSource(name, "person_profile", rules);
  }
  if (COMPANY_FIELD_SLOTS.includes(name)) return missingSource(name, "company_profile", rules);
  if (CONTEXT_SOURCE_KEYS.includes(name)) return missingSource(name, name, rules);
  return { code: "slot-unknown", message: `Unknown slot {{${name}}}.` };
}

function missingSource(slot: string, source: string, rules: SlotRules): SlotProblem | undefined {
  if (rules.contextSources !== undefined && !rules.contextSources.includes(source)) {
    return {
      code: "slot-source",
      message: `Slot {{${slot}}} needs ${source} in the action's context_sources.`,
    };
  }
  return undefined;
}

export function fillSlots(text: string, values: SlotValues): FilledText {
  const tokens = scanSlots(text).tokens;
  const emptySlots: string[] = [];
  let output = "";
  let cursor = 0;
  for (const token of tokens) {
    output += text.slice(cursor, token.start);
    const value = values[token.name];
    if (value === undefined || value === null) {
      if (!emptySlots.includes(token.name)) emptySlots.push(token.name);
    } else {
      output += String(value);
    }
    cursor = token.end;
  }
  output += text.slice(cursor);
  return { text: output, emptySlots };
}
