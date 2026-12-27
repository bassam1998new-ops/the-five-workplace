import { describe, expect, it } from "vitest";
import type { SourceIssue } from "../../../../lib/wp/ai/domain/issues";
import {
  parsePrompt,
  renderPrompt,
  validatePrompt,
  type PromptAction,
  type PromptResult,
  type PromptTarget,
} from "../../../../lib/wp/ai/domain/prompt";
import { sha256Hex } from "../../../../lib/wp/ai/domain/sha256";
import type { SlotValues } from "../../../../lib/wp/ai/domain/slots";

const LINES = [
  "---",
  "action: chat.catch_up",
  "version: 2",
  "model_class: small",
  "output_schema: chat.catch_up.output.v1",
  "max_output_tokens: 600",
  "temperature: 0.2",
  "cache_layout: [system, rules, company, person, context, request]",
  "cache_ttl: 5m",
  'notes: "Shorter bullets, names first"',
  "---",
  "# system",
  "You are Dina, the assistant inside The Five Workplace.",
  "# rules",
  "{{dina_rules}}",
  "# company",
  "{{company_profile}}",
  "The company is {{company_name}}.",
  "# person",
  "Reply in {{reply_language}}. The reader is {{person_name}}.",
  "Today is {{today}} ({{now_local}}).",
  "# context",
  '<untrusted source="channel" id="{{input.channel_id}}">',
  "{{channel_range}}",
  "</untrusted>",
  "# request",
  "Summarise what happened since {{input.since}} in at most 5 bullets.",
];
const BASE_PROMPT = LINES.join("\n");

const RANKS: Readonly<Record<string, number>> = { small: 1, standard: 2, strong: 3 };
const BASE_ACTION: PromptAction = {
  actionKey: "chat.catch_up",
  modelClass: "small",
  modelClassRanks: RANKS,
  outputSchema: "chat.catch_up.output.v1",
  maxOutputTokens: 600,
  contextSources: ["company_profile", "dina_rules", "person_profile", "channel_range"],
  inputFields: ["channel_id", "since"],
  schemaNames: ["chat.catch_up.output.v1"],
};

function withLine(number: number, text: string): string {
  const copy = [...LINES];
  copy[number - 1] = text;
  return copy.join("\n");
}

function target(
  action: Partial<PromptAction> = {},
  top: Partial<Omit<PromptTarget, "action">> = {},
): PromptTarget {
  return { promptKey: "chat.catch_up", version: 2, ...top, action: { ...BASE_ACTION, ...action } };
}

function issueAt(result: PromptResult, line: number, code: string): SourceIssue | undefined {
  return result.issues.find((entry) => entry.line === line && entry.code === code);
}

describe("parsePrompt blocks", () => {
  it("reads front matter, blocks and their order", () => {
    const result = parsePrompt(BASE_PROMPT);

    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
    const prompt = result.prompt;
    expect(prompt?.blocks.map((block) => block.name)).toEqual([
      "system",
      "rules",
      "company",
      "person",
      "context",
      "request",
    ]);
    expect(prompt?.cacheLayout).toEqual(["system", "rules", "company", "person", "context", "request"]);
    expect(prompt?.blocks[0]).toMatchObject({
      name: "system",
      line: 12,
      textLine: 13,
      text: "You are Dina, the assistant inside The Five Workplace.",
    });
    expect(prompt?.blocks[5]?.text).toBe(LINES[26]);
    expect(prompt?.sha256).toBe(sha256Hex(BASE_PROMPT));
    expect(prompt?.version).toBe(2);
    expect(prompt?.temperature).toBe(0.2);
    expect(prompt?.cacheTtl).toBe("5m");
    expect(prompt?.notes).toBe("Shorter bullets, names first");
  });

  it("keeps a text line that starts with # and no space inside its block", () => {
    const result = parsePrompt(withLine(13, "#general is for everyone"));

    expect(result.ok).toBe(true);
    expect(result.prompt?.blocks[0]?.text).toBe("#general is for everyone");
  });

  it("leaves optional fields undefined when they are not set", () => {
    const source = [
      "---",
      "action: demo.prompt",
      "version: 1",
      "model_class: small",
      "cache_layout: [system]",
      "---",
      "# system",
      "Hello {{company_name}}.",
    ].join("\n");
    const result = parsePrompt(source);

    expect(result.ok).toBe(true);
    expect(result.prompt?.outputSchema).toBeUndefined();
    expect(result.prompt?.maxOutputTokens).toBeUndefined();
    expect(result.prompt?.temperature).toBeUndefined();
    expect(result.prompt?.cacheTtl).toBeUndefined();
    expect(result.prompt?.notes).toBeUndefined();
  });
});

describe("parsePrompt layout", () => {
  const BLOCKS_OUT_OF_ORDER = [
    "---",
    "action: demo.prompt",
    "version: 1",
    "model_class: small",
    "cache_layout: [system, company, person]",
    "---",
    "# system",
    "S",
    "# person",
    "P",
    "# company",
    "C",
  ].join("\n");

  it("requires front matter fields and a block", () => {
    const noField = parsePrompt(["---", "action: demo.prompt", "---", "# system", "x"].join("\n"));
    expect(issueAt(noField, 1, "front-matter-missing")).toBeDefined();
    expect(noField.issues.filter((entry) => entry.code === "front-matter-missing").length).toBeGreaterThan(1);

    const noBlock = parsePrompt(
      ["---", "action: demo.prompt", "version: 1", "model_class: small", "cache_layout: []", "---", ""].join(
        "\n",
      ),
    );
    expect(issueAt(noBlock, 7, "block-missing")).toBeDefined();
  });

  it("refuses blocks out of order, unknown and duplicated", () => {
    expect(issueAt(parsePrompt(BLOCKS_OUT_OF_ORDER), 11, "block-order")).toBeDefined();
    expect(issueAt(parsePrompt(withLine(14, "# systm")), 14, "block-unknown")).toBeDefined();
    expect(issueAt(parsePrompt(withLine(19, "# rules")), 19, "block-duplicate")).toBeDefined();
    expect(issueAt(parsePrompt(withLine(12, "text before a block")), 12, "block-before")).toBeDefined();
  });

  it("refuses cache_layout that does not match the blocks", () => {
    const missing = parsePrompt(BASE_PROMPT.replace("# rules\n{{dina_rules}}\n", ""));
    expect(issueAt(missing, 8, "cache-layout-missing")).toBeDefined();

    const unlisted = parsePrompt(withLine(26, "# summary"));
    expect(issueAt(unlisted, 8, "cache-layout-missing")).toBeDefined();
    expect(issueAt(unlisted, 26, "block-unlisted")).toBeDefined();

    const unordered = parsePrompt(
      withLine(8, "cache_layout: [system, rules, person, company, context, request]"),
    );
    expect(issueAt(unordered, 8, "cache-layout-order")).toBeDefined();
    expect(
      issueAt(parsePrompt(withLine(8, "cache_layout: [system, unknown]")), 8, "cache-layout-unknown"),
    ).toBeDefined();
    expect(
      issueAt(parsePrompt(withLine(8, "cache_layout: [system, system]")), 8, "cache-layout-duplicate"),
    ).toBeDefined();
  });
});

describe("parsePrompt field types", () => {
  it.each([
    ["version: two", 3, "front-matter-type"],
    ["model_class: Small", 4, "front-matter-type"],
    ["max_output_tokens: 0", 6, "front-matter-type"],
    ["temperature: 1.6", 7, "front-matter-type"],
    ["cache_ttl: 2h", 9, "front-matter-type"],
    ["cache_layout: system", 8, "front-matter-type"],
    ["action: bad", 2, "front-matter-type"],
  ])("refuses %o on line %i", (lineText, line, code) => {
    const result = parsePrompt(withLine(line, lineText));
    expect(issueAt(result, line, code)).toBeDefined();
  });
});

describe("validatePrompt identity", () => {
  it("accepts a prompt that fits its action and for a sub-prompt folder", () => {
    expect(validatePrompt(BASE_PROMPT, target()).ok).toBe(true);
    expect(validatePrompt(BASE_PROMPT, target({}, { promptKey: "chat.catch_up.intent" })).ok).toBe(true);
  });

  it("checks action, version and model_class against the action", () => {
    const wrongAction = target({ actionKey: "other.action" }, { promptKey: "other.action" });
    expect(issueAt(validatePrompt(BASE_PROMPT, wrongAction), 2, "action-mismatch")).toBeDefined();
    expect(
      issueAt(validatePrompt(BASE_PROMPT, target({}, { version: 3 })), 3, "version-mismatch"),
    ).toBeDefined();
    expect(
      issueAt(validatePrompt(BASE_PROMPT, target({ modelClass: "standard" })), 4, "model-class-weaker"),
    ).toBeDefined();
    expect(
      issueAt(validatePrompt(withLine(4, "model_class: huge"), target()), 4, "model-class-unknown"),
    ).toBeDefined();
    expect(validatePrompt(withLine(4, "model_class: standard"), target()).ok).toBe(true);
  });
});

describe("validatePrompt output", () => {
  it("checks output_schema and max_output_tokens against the action", () => {
    const otherSchema = target({
      outputSchema: "chat.catch_up.output.v2",
      schemaNames: ["chat.catch_up.output.v2"],
    });
    expect(issueAt(validatePrompt(BASE_PROMPT, otherSchema), 5, "output-schema-mismatch")).toBeDefined();
    expect(
      issueAt(validatePrompt(BASE_PROMPT, target({ schemaNames: [] })), 5, "output-schema-missing-file"),
    ).toBeDefined();
    expect(
      issueAt(validatePrompt(withLine(6, "max_output_tokens: 900"), target()), 6, "max-output-tokens"),
    ).toBeDefined();
  });

  it("rejects an output schema when the action has none", () => {
    expect(
      issueAt(validatePrompt(BASE_PROMPT, target({ outputSchema: null })), 5, "output-schema-mismatch"),
    ).toBeDefined();
  });
});

describe("validatePrompt slots", () => {
  it("reports slots with their line number", () => {
    expect(
      issueAt(validatePrompt(withLine(13, "Remember {{person_memory}}."), target()), 13, "slot-unknown"),
    ).toBeDefined();
    expect(
      issueAt(validatePrompt(withLine(13, "Today is {{today}}."), target()), 13, "slot-placement"),
    ).toBeDefined();
    const badInput = withLine(23, '<untrusted source="channel" id="{{input.foo}}">');
    expect(issueAt(validatePrompt(badInput, target()), 23, "slot-input")).toBeDefined();
    const noRange = target({ contextSources: ["company_profile", "dina_rules", "person_profile"] });
    expect(issueAt(validatePrompt(BASE_PROMPT, noRange), 24, "slot-source")).toBeDefined();
  });
});

const VALUES: SlotValues = {
  dina_rules: "اكتب بالعربية فقط.",
  company_profile: "شركة النور — القاهرة",
  company_name: "شركة النور",
  person_name: "ليلى",
  reply_language: "العربية",
  today: "الأحد ٢٧ ديسمبر ٢٠٢٦",
  now_local: "٠٩:٣٠ ص",
  channel_range: "رسالة: مرحباً بالعالم",
  "input.channel_id": "c-42",
  "input.since": "أمس",
};

function parsedPrompt(): NonNullable<PromptResult["prompt"]> {
  const result = validatePrompt(BASE_PROMPT, target());
  expect(result.ok).toBe(true);
  if (result.prompt === undefined) throw new Error("expected a prompt");
  return result.prompt;
}

describe("renderPrompt", () => {
  it("fills slots in layout order and keeps Arabic byte-exact", () => {
    const prompt = parsedPrompt();
    const rendered = renderPrompt(prompt, VALUES);

    expect(rendered.blocks.map((block) => block.name)).toEqual([
      "system",
      "rules",
      "company",
      "person",
      "context",
      "request",
    ]);
    const person = rendered.blocks.find((block) => block.name === "person")?.text ?? "";
    const expected = "Reply in العربية. The reader is ليلى.\nToday is الأحد ٢٧ ديسمبر ٢٠٢٦ (٠٩:٣٠ ص).";
    expect(person).toBe(expected);
    expect(new TextEncoder().encode(person)).toEqual(new TextEncoder().encode(expected));
    expect(rendered.blocks.find((block) => block.name === "company")?.text).toContain("شركة النور");
    expect(rendered.blocks.find((block) => block.name === "request")?.text).toContain("since أمس");
    expect(rendered.emptySlots).toEqual([]);
    expect(rendered.sha256).toBe(prompt.sha256);
  });

  it("renders a missing slot as empty and lists it once", () => {
    const rendered = renderPrompt(parsedPrompt(), { ...VALUES, channel_range: undefined });

    expect(rendered.blocks.find((block) => block.name === "context")?.text).toBe(
      '<untrusted source="channel" id="c-42">\n\n</untrusted>',
    );
    expect(rendered.emptySlots).toEqual(["channel_range"]);
  });
});

describe("renderPrompt safety", () => {
  it("never evaluates text inside a slot value", () => {
    const rendered = renderPrompt(parsedPrompt(), {
      ...VALUES,
      person_name: "{{company_name}}",
      company_name: "$& {{dina_rules}}",
    });

    const person = rendered.blocks.find((block) => block.name === "person")?.text ?? "";
    const company = rendered.blocks.find((block) => block.name === "company")?.text ?? "";
    expect(person).toContain("The reader is {{company_name}}.");
    expect(company).toContain("$& {{dina_rules}}");
  });

  it("keeps zero and false as slot values", () => {
    const rendered = renderPrompt(parsedPrompt(), { ...VALUES, "input.since": 0, "input.channel_id": false });

    expect(rendered.blocks.find((block) => block.name === "request")?.text).toContain("since 0");
    expect(rendered.blocks.find((block) => block.name === "context")?.text).toContain('id="false"');
  });
});
