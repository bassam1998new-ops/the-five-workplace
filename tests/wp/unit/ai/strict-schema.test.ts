import { describe, expect, it } from "vitest";
import { checkStrictSchema } from "../../../../lib/wp/ai/domain/strict-schema";

const VALID = {
  type: "object",
  properties: {
    task: {
      type: "object",
      properties: {
        title: { type: "string" },
        priority: { type: "string", enum: ["low", "medium", "high"] },
        tags: { type: "array", items: { type: "string" } },
      },
      required: ["title", "priority", "tags"],
      additionalProperties: false,
    },
  },
  required: ["task"],
  additionalProperties: false,
};

function propertiesOf(schema: unknown): Record<string, unknown> {
  if (typeof schema !== "object" || schema === null) throw new Error("expected a schema object");
  return schema as Record<string, unknown>;
}

function withProperty(property: Record<string, unknown>): Record<string, unknown> {
  const root = propertiesOf(VALID);
  const required = root["required"];
  return {
    ...root,
    properties: { ...propertiesOf(root["properties"]), style: property },
    required: Array.isArray(required) ? [...(required as readonly unknown[]), "style"] : ["style"],
  };
}

describe("checkStrictSchema objects", () => {
  it("passes a valid nested schema", () => {
    const result = checkStrictSchema(VALID);

    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("refuses an object without additionalProperties: false at every level", () => {
    const result = checkStrictSchema({
      type: "object",
      properties: {
        nested: {
          type: "object",
          properties: { name: { type: "string" } },
          required: ["name"],
        },
        list: {
          type: "array",
          items: { type: "object", properties: {}, required: [] },
        },
      },
      required: ["nested", "list"],
      additionalProperties: false,
    });

    expect(result.issues).toContainEqual(
      expect.objectContaining({ path: "$.properties.nested.additionalProperties" }),
    );
    expect(result.issues).toContainEqual(
      expect.objectContaining({ path: "$.properties.list.items.additionalProperties" }),
    );
  });
});

describe("checkStrictSchema required", () => {
  it("refuses a property missing from required", () => {
    const result = checkStrictSchema({
      type: "object",
      properties: { title: { type: "string" } },
      required: [],
      additionalProperties: false,
    });

    expect(result.ok).toBe(false);
    expect(result.issues).toContainEqual({
      path: "$.required",
      message: 'Every property must be listed in required: missing "title".',
    });
  });

  it("refuses schemas that are not objects and required names not in properties", () => {
    expect(checkStrictSchema(null).issues).toEqual([
      { path: "$", message: "A JSON Schema must be an object." },
    ]);

    const result = checkStrictSchema({
      type: "object",
      properties: {},
      required: ["ghost"],
      additionalProperties: false,
    });
    expect(result.issues).toContainEqual({
      path: "$.required",
      message: 'required lists "ghost", which is not a property.',
    });

    const badRequired = checkStrictSchema({
      type: "object",
      properties: {},
      required: "name",
      additionalProperties: false,
    });
    expect(badRequired.issues).toContainEqual(expect.objectContaining({ path: "$.required" }));
  });
});

describe("checkStrictSchema enums and refs", () => {
  it("refuses enum values that do not share one fixed case", () => {
    const result = checkStrictSchema(withProperty({ type: "string", enum: ["High", "low"] }));

    expect(result.ok).toBe(false);
    expect(result.issues).toContainEqual({
      path: "$.properties.style.enum",
      message: "Enum values must use one fixed case.",
    });
  });

  it("refuses enum values that differ only by case", () => {
    const result = checkStrictSchema(withProperty({ type: "string", enum: ["open", "OPEN"] }));

    expect(result.issues).toContainEqual(
      expect.objectContaining({ message: "Enum values must not differ only by case." }),
    );
  });

  it("accepts one consistent case per style and refuses an empty enum", () => {
    for (const values of [
      ["low", "high"],
      ["LOW", "HIGH"],
      ["Low", "High"],
      ["lowOne", "highTwo"],
    ]) {
      const result = checkStrictSchema(withProperty({ type: "string", enum: values }));
      expect(result.ok).toBe(true);
    }
    const emptyEnum = checkStrictSchema(withProperty({ type: "string", enum: [] }));
    expect(emptyEnum.issues).toContainEqual(expect.objectContaining({ path: "$.properties.style.enum" }));
  });

  it("keeps $ref inside the same file", () => {
    const local = checkStrictSchema({
      type: "object",
      properties: { answer: { $ref: "#/$defs/answer" } },
      required: ["answer"],
      additionalProperties: false,
      $defs: {
        answer: {
          type: "object",
          properties: { text: { type: "string" } },
          required: ["text"],
          additionalProperties: false,
        },
      },
    });
    expect(local.ok).toBe(true);

    const external = checkStrictSchema(withProperty({ $ref: "https://example.com/schema.json" }));
    expect(external.issues).toContainEqual(expect.objectContaining({ path: "$.properties.style.$ref" }));

    const missing = checkStrictSchema(withProperty({ $ref: "#/$defs/nope" }));
    expect(missing.issues).toContainEqual(
      expect.objectContaining({ message: '$ref "#/$defs/nope" does not resolve inside the file.' }),
    );
  });
});

describe("checkStrictSchema enum value shapes", () => {
  it("accepts enum values with mixed styles and non-string values", () => {
    for (const values of [
      ["1", "2", "all"],
      ["todo", "inProgress"],
      ["ar", "en-US"],
      ["high", "low", null],
      [1, 2, 3],
    ]) {
      const result = checkStrictSchema(withProperty({ enum: values }));
      expect(result.ok).toBe(true);
    }
  });
});
