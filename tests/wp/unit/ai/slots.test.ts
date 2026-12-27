import { describe, expect, it } from "vitest";
import {
  checkSlotName,
  fillSlots,
  scanSlots,
  COMPANY_FIELD_SLOTS,
  CONTEXT_SOURCE_KEYS,
  PERSON_FIELD_SLOTS,
  type SlotRules,
  type SlotValues,
} from "../../../../lib/wp/ai/domain/slots";

const SOURCES: readonly string[] = ["company_profile", "dina_rules", "person_profile"];
const INPUTS: readonly string[] = ["channel_id"];

function rules(overrides: Partial<SlotRules> = {}): SlotRules {
  return {
    contextSources: SOURCES,
    inputFields: INPUTS,
    allowTimeSlots: false,
    ...overrides,
  };
}

describe("slot names", () => {
  it("lists the known sources and exported fields once", () => {
    expect(CONTEXT_SOURCE_KEYS).toContain("dina_rules");
    expect(PERSON_FIELD_SLOTS).toEqual(expect.arrayContaining(["person_name", "today"]));
    expect(COMPANY_FIELD_SLOTS).toEqual(expect.arrayContaining(["company_name", "work_week"]));
    expect(new Set(CONTEXT_SOURCE_KEYS).size).toBe(CONTEXT_SOURCE_KEYS.length);
  });

  it("accepts sources, exported fields and input fields that the action has", () => {
    expect(checkSlotName("dina_rules", rules())).toBeUndefined();
    expect(checkSlotName("company_name", rules())).toBeUndefined();
    expect(checkSlotName("person_name", rules())).toBeUndefined();
    expect(checkSlotName("input.channel_id", rules())).toBeUndefined();
  });

  it("rejects unknown slots and names with wrong syntax", () => {
    expect(checkSlotName("person_memory", rules())).toMatchObject({ code: "slot-unknown" });
    expect(checkSlotName("company", rules())).toMatchObject({ code: "slot-unknown" });
    expect(checkSlotName("bad name", rules())).toMatchObject({ code: "slot-syntax" });
    expect(checkSlotName("input.a.b", rules())).toMatchObject({ code: "slot-syntax" });
    expect(checkSlotName("", rules())).toMatchObject({ code: "slot-syntax" });
  });

  it("requires the source behind a slot to be in the action's context_sources", () => {
    expect(checkSlotName("dina_rules", rules({ contextSources: [] }))).toMatchObject({ code: "slot-source" });
    expect(checkSlotName("company_name", rules({ contextSources: ["person_profile"] }))).toMatchObject({
      code: "slot-source",
    });
    expect(checkSlotName("person_name", rules({ contextSources: ["company_profile"] }))).toMatchObject({
      code: "slot-source",
    });
  });

  it("keeps today and now_local out of cached blocks", () => {
    expect(checkSlotName("today", rules({ allowTimeSlots: true }))).toBeUndefined();
    expect(checkSlotName("now_local", rules({ allowTimeSlots: true }))).toBeUndefined();
    expect(checkSlotName("today", rules())).toMatchObject({ code: "slot-placement" });
    expect(checkSlotName("now_local", rules())).toMatchObject({ code: "slot-placement" });
  });

  it("requires input fields to exist in the input schema", () => {
    expect(checkSlotName("input.other", rules())).toMatchObject({ code: "slot-input" });
    expect(checkSlotName("input.anything", rules({ inputFields: [] }))).toMatchObject({ code: "slot-input" });
    expect(checkSlotName("input.anything", rules({ inputFields: undefined }))).toBeUndefined();
  });
});

describe("scanSlots", () => {
  it("finds every slot with its line number", () => {
    const scan = scanSlots("one {{a}}\ntwo {{input.b}} and {{c}}", 10);

    expect(scan.issues).toEqual([]);
    expect(scan.tokens.map((token) => [token.name, token.line])).toEqual([
      ["a", 10],
      ["input.b", 11],
      ["c", 11],
    ]);
  });

  it("reports an unclosed slot on the line where it starts", () => {
    const scan = scanSlots("first line\nsecond {{broken\nthird {{fine}}", 5);

    expect(scan.issues).toEqual([{ line: 6, code: "slot-unclosed", message: "A slot must end with }}." }]);
    expect(scan.tokens.map((token) => [token.name, token.line])).toEqual([["fine", 7]]);
  });

  it("does not treat a single brace as a slot", () => {
    const scan = scanSlots("a {b} and {{c}}", 1);

    expect(scan.issues).toEqual([]);
    expect(scan.tokens.map((token) => token.name)).toEqual(["c"]);
  });
});

describe("fillSlots", () => {
  it("fills slots and lists missing values once", () => {
    const values: SlotValues = { a: "A", c: null };
    const filled = fillSlots("{{a}} {{missing}} {{c}} {{missing}}", values);

    expect(filled.text).toBe("A   ");
    expect(filled.emptySlots).toEqual(["missing", "c"]);
  });

  it("keeps zero, false and empty strings as values", () => {
    const values: SlotValues = { zero: 0, flag: false, text: "" };
    const filled = fillSlots("{{zero}}|{{flag}}|{{text}}", values);

    expect(filled.text).toBe("0|false|");
    expect(filled.emptySlots).toEqual([]);
  });

  it("keeps Arabic byte-exact and never re-reads a filled value", () => {
    const values: SlotValues = { name: "ليلى", nested: "{{name}}", cash: "$& $1" };
    const filled = fillSlots("مرحبا {{name}} — {{nested}} — {{cash}}", values);

    expect(filled.text).toBe("مرحبا ليلى — {{name}} — $& $1");
    expect(new TextEncoder().encode(filled.text)).toEqual(
      new TextEncoder().encode("مرحبا ليلى — {{name}} — $& $1"),
    );
  });
});
