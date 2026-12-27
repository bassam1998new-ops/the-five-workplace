import { describe, expect, it } from "vitest";
import { canonicalJson, toolSchemaHash } from "../../../../lib/wp/ai/domain/tool-schema-hash";

const SCHEMA = {
  type: "object",
  properties: {
    b: { type: "string", description: "b" },
    a: { type: "string", description: "a" },
  },
  required: ["a", "b"],
  additionalProperties: false,
};

describe("canonicalJson", () => {
  it("sorts keys, removes whitespace and keeps array order", () => {
    expect(canonicalJson({ b: 1, a: { d: [true, null, "x"], c: "قيمة" } })).toBe(
      '{"a":{"c":"قيمة","d":[true,null,"x"]},"b":1}',
    );
  });

  it("matches the JSON rules for undefined and non-finite numbers", () => {
    expect(canonicalJson({ keep: 1, drop: undefined, list: [undefined, Number.NaN] })).toBe(
      '{"keep":1,"list":[null,null]}',
    );
  });

  it("refuses values that JSON cannot hold", () => {
    expect(() => canonicalJson(undefined)).toThrow(TypeError);
    expect(() => canonicalJson(1n)).toThrow(TypeError);
  });
});

describe("toolSchemaHash", () => {
  it("gives the same hash when object keys are written in another order", () => {
    const reordered = {
      additionalProperties: false,
      required: ["a", "b"],
      properties: {
        a: { description: "a", type: "string" },
        b: { description: "b", type: "string" },
      },
      type: "object",
    };

    expect(toolSchemaHash(reordered)).toBe(toolSchemaHash(SCHEMA));
    expect(toolSchemaHash(SCHEMA)).toBe("167b74da7c35cd61c676a4257a60f1b47d5e875ea45370279fb0f0b766218ebd");
  });

  it("gives a new hash when one description changes", () => {
    const changed = {
      ...SCHEMA,
      properties: { ...SCHEMA.properties, b: { type: "string", description: "b changed" } },
    };

    expect(toolSchemaHash(changed)).not.toBe(toolSchemaHash(SCHEMA));
  });
});
