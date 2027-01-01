import * as z from "zod";

const description = z.string().optional();
const reference = z.string().startsWith("#/$defs/");
const scalarName = z.enum(["string", "integer", "number", "boolean"]);

const scalar = z.strictObject({
  description,
  type: z.union([scalarName, z.tuple([scalarName, z.literal("null")])]),
  format: z.enum(["uuid", "date-time", "date", "int64"]).optional(),
});
const named = z.strictObject({ description, $ref: reference });
const nullableNamed = z.strictObject({
  description,
  anyOf: z.tuple([z.strictObject({ $ref: reference }), z.strictObject({ type: z.literal("null") })]),
});
const property = z.union([scalar, named, nullableNamed]);

const object = z.strictObject({
  type: z.literal("object"),
  required: z.array(z.string()),
  properties: z.record(z.string().regex(/^[a-z]+(_[a-z]+)*$/u), property),
});
const event = z.strictObject({
  description: z.string(),
  "x-wp-sent-by": z.literal("apps").optional(),
  type: z.literal("object"),
  required: z.tuple([z.literal("v"), z.literal("type"), z.literal("data")]),
  properties: z.strictObject({
    v: z.strictObject({ const: z.literal(1) }),
    type: z.strictObject({ const: z.string().regex(/^[a-z]+([._][a-z]+)*$/u) }),
    data: object,
  }),
});
const enumeration = z.strictObject({
  type: z.literal("string"),
  enum: z.array(z.string().regex(/^[a-z]+(_[a-z]+)*$/u)).min(1),
});
const topic = z.strictObject({
  topic: z.string().regex(/^wp:[a-z]+:\{[a-z]+_id\}$/u),
  who: z.string(),
  events: z.array(z.string()).min(1),
});

/**
 * The part of JSON Schema the contract may use. Anything else is refused, because the generators would leave it
 * out without a word.
 */
export const eventsFile = z.strictObject({
  $schema: z.literal("https://json-schema.org/draft/2020-12/schema"),
  $id: z.url(),
  title: z.string(),
  description: z.string(),
  "x-wp-topics": z.record(z.string().regex(/^[a-z]+$/u), topic),
  oneOf: z.array(named),
  $defs: z.record(z.string(), z.union([event, object, enumeration])),
});

export type Definition = z.infer<typeof eventsFile>["$defs"][string];
export type EventSchema = z.infer<typeof event>;
export type ObjectSchema = z.infer<typeof object>;
export type PropertySchema = z.infer<typeof property>;
export type ScalarSchema = z.infer<typeof scalar>;
