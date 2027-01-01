import * as z from "zod";
import {
  eventsFile,
  type Definition,
  type EventSchema,
  type ObjectSchema,
  type PropertySchema,
  type ScalarSchema,
} from "./schema.ts";

export const EVENTS_FILE = "openapi/workplace-events.v1.json";

/** What an app reads for a word its version does not know, so no word of the contract may be called this. */
export const UNKNOWN_WORD = "unknown";

export type Scalar = "id" | "time" | "day" | "text" | "integer" | "long" | "number" | "boolean";

export interface Field {
  readonly name: string;
  readonly type: { readonly scalar: Scalar } | { readonly named: string };
  readonly nullable: boolean;
  readonly description: string | undefined;
}

export interface LiveEvent {
  readonly type: string;
  readonly description: string;
  /** True for an event the apps send themselves; the database sends all others. */
  readonly sentByApps: boolean;
  readonly fields: readonly Field[];
}

interface Topic {
  readonly name: string;
  /** The topic without the id that ends it, such as `wp:org:`. */
  readonly prefix: string;
  /** The name of that id, such as `org_id`. */
  readonly id: string;
  readonly who: string;
  readonly events: readonly string[];
}

export interface Contract {
  readonly events: readonly LiveEvent[];
  readonly enums: ReadonlyMap<string, readonly string[]>;
  readonly objects: ReadonlyMap<string, readonly Field[]>;
  readonly topics: readonly Topic[];
}

const SCALARS: Readonly<Record<string, Scalar>> = {
  "string uuid": "id",
  "string date-time": "time",
  "string date": "day",
  string: "text",
  integer: "integer",
  "integer int64": "long",
  number: "number",
  boolean: "boolean",
};

const isEvent = (definition: Definition): definition is EventSchema => "description" in definition;
const isObject = (definition: Definition): definition is ObjectSchema => "required" in definition;
const target = (reference: string): string => reference.slice("#/$defs/".length);

function scalarOf(name: string, schema: ScalarSchema): Scalar {
  const type = typeof schema.type === "string" ? schema.type : schema.type[0];
  const key = schema.format === undefined ? type : `${type} ${schema.format}`;
  const scalar = SCALARS[key];
  if (scalar === undefined) throw new Error(`${name}: "${key}" is not a type of the contract`);
  return scalar;
}

function fieldOf(name: string, schema: PropertySchema): Field {
  const shared = { name, description: schema.description };
  if ("$ref" in schema) return { ...shared, type: { named: target(schema.$ref) }, nullable: false };
  if ("anyOf" in schema) return { ...shared, type: { named: target(schema.anyOf[0].$ref) }, nullable: true };
  return {
    ...shared,
    type: { scalar: scalarOf(name, schema) },
    nullable: typeof schema.type !== "string",
  };
}

function fieldsOf(owner: string, schema: ObjectSchema): Field[] {
  const names = Object.keys(schema.properties);
  if (names.join() !== schema.required.join()) {
    throw new Error(`${owner}: "required" must name every field, in the same order; an empty field is null`);
  }
  return Object.entries(schema.properties).map(([name, property]) => fieldOf(name, property));
}

function eventOf(name: string, schema: EventSchema): LiveEvent {
  if (schema.properties.type.const !== name) throw new Error(`${name}: its "type" must be the same name`);
  return {
    type: name,
    description: schema.description,
    sentByApps: schema["x-wp-sent-by"] === "apps",
    fields: fieldsOf(name, schema.properties.data),
  };
}

function topicOf([name, { topic, who, events }]: readonly [
  string,
  z.infer<typeof eventsFile>["x-wp-topics"][string],
]): Topic {
  const start = topic.indexOf("{");
  return { name, prefix: topic.slice(0, start), id: topic.slice(start + 1, -1), who, events };
}

/** The phone apps write only ids and text themselves; a time or a shared word would leave them in another form. */
function refuseUnsendable(event: LiveEvent): void {
  const other = event.fields.find(
    ({ type }) => "named" in type || (type.scalar !== "id" && type.scalar !== "text"),
  );
  if (event.sentByApps && other !== undefined) {
    throw new Error(`${event.type}.${other.name}: an event that apps send holds only ids and text`);
  }
}

const sorted = (names: Iterable<string>): string => [...new Set(names)].sort().join(", ");

function refuseGaps({ events, enums, objects, topics }: Contract, listed: readonly string[]): void {
  const names = sorted(events.map((event) => event.type));
  if (sorted(listed) !== names) throw new Error(`"oneOf" must list exactly the events: ${names}`);
  if (sorted(topics.flatMap((topic) => topic.events)) !== names) {
    throw new Error(`"x-wp-topics" must place exactly the events: ${names}`);
  }
  const fields = [...events.map((event) => event.fields), ...objects.values()].flat();
  const used = fields.flatMap((field) => ("named" in field.type ? [field.type.named] : []));
  const known = sorted([...enums.keys(), ...objects.keys()]);
  if (sorted(used) !== known) throw new Error(`Every shared type must exist and be used: ${known}`);
  const reserved = [...enums].find(([, words]) => words.includes(UNKNOWN_WORD));
  if (reserved !== undefined)
    throw new Error(`${reserved[0]}: "${UNKNOWN_WORD}" is what the apps read for a new word`);
}

/** Reads the contract file, and refuses one that the three generators could not all follow. */
export function parseContract(text: string): Contract {
  const parsed = eventsFile.safeParse(JSON.parse(text));
  if (!parsed.success) throw new Error(`${EVENTS_FILE} is not valid:\n${z.prettifyError(parsed.error)}`);
  const definitions = Object.entries(parsed.data.$defs);
  const contract: Contract = {
    events: definitions.flatMap(([name, schema]) => (isEvent(schema) ? [eventOf(name, schema)] : [])),
    enums: new Map(
      definitions.flatMap(([name, schema]) => ("enum" in schema ? [[name, schema.enum] as const] : [])),
    ),
    objects: new Map(
      definitions.flatMap(([name, schema]) =>
        isObject(schema) && !isEvent(schema) ? [[name, fieldsOf(name, schema)] as const] : [],
      ),
    ),
    topics: Object.entries(parsed.data["x-wp-topics"]).map(topicOf),
  };
  contract.events.forEach(refuseUnsendable);
  refuseGaps(
    contract,
    parsed.data.oneOf.map((entry) => target(entry.$ref)),
  );
  return contract;
}
