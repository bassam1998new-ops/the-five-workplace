import { UNKNOWN_WORD, type Contract, type Field, type LiveEvent, type Scalar } from "./contract.ts";
import { camel, eventName } from "./names.ts";

const SCALARS: Readonly<Record<Scalar, string>> = {
  id: "z.uuid()",
  time: "z.iso.datetime({ offset: true })",
  day: "z.iso.date()",
  text: "z.string()",
  integer: "z.int()",
  long: "z.int()",
  number: "z.number()",
  boolean: "z.boolean()",
};

const comment = (indent: string, text: string | undefined): string =>
  text === undefined ? "" : `${indent}/** ${text} */\n`;

function property(indent: string, field: Field): string {
  const type = "named" in field.type ? `z${field.type.named}` : SCALARS[field.type.scalar];
  return `${comment(indent, field.description)}${indent}${field.name}: ${type}${field.nullable ? ".nullable()" : ""},\n`;
}

const fields = (indent: string, list: readonly Field[]): string =>
  list.map((field) => property(indent, field)).join("");

function eventSchema(event: LiveEvent): string {
  return [
    comment("", event.description),
    `export const z${eventName(event.type)} = z.object({\n`,
    `  v: z.literal(1),\n  type: z.literal("${event.type}"),\n`,
    `  data: z.object({\n${fields("    ", event.fields)}  }),\n});\n`,
  ].join("");
}

function enumSchema(name: string, words: readonly string[]): string {
  const known = JSON.stringify([...words, UNKNOWN_WORD]);
  return [
    comment("", `\`${UNKNOWN_WORD}\` stands for a word of a newer server.`),
    `export const z${name} = z.string().pipe(z.enum(${known}).catch("${UNKNOWN_WORD}"));`,
  ].join("");
}

function topicEvents(topics: Contract["topics"]): string {
  const entries = topics.map(({ name, who, events }) => {
    const types = events.map((event) => `"${event}"`).join(" | ");
    return `${comment("  ", `${who}.`)}  ${name}: LiveEventOf<${types}>;\n`;
  });
  return `/** The events of each topic. */\nexport interface TopicEvents {\n${entries.join("")}}`;
}

function topicNames(topics: Contract["topics"]): string {
  const entries = topics.map(({ name, prefix, id }) => {
    const parameter = camel(id);
    return `  ${name}: (${parameter}: string) => \`${prefix}\${${parameter}}\`,\n`;
  });
  return `export const liveTopics = {\n${entries.join("")}} as const;`;
}

const READER = `/**
 * The event in a broadcast, or null for one that this version of the app does not know.
 * Throws when a known event breaks the contract.
 */
export function readLiveEvent(payload: unknown): LiveEvent | null {
  const { v, type } = zEnvelope.parse(payload);
  return v === 1 && eventTypes.has(type) ? zLiveEvent.parse(payload) : null;
}
`;

/** The Zod schemas, the types, the topics and the reader of the web and desktop app. */
export function typescript({ events, enums, objects, topics }: Contract, header: string): string {
  return [
    `// ${header}\n\nimport * as z from "zod";`,
    ...[...enums].map(([name, words]) => enumSchema(name, words)),
    ...[...objects].map(([name, list]) => `export const z${name} = z.object({\n${fields("  ", list)}});`),
    ...events.map((event) => eventSchema(event).trimEnd()),
    `export const zLiveEvent = z.discriminatedUnion("type", [\n${events.map((event) => `  z${eventName(event.type)},\n`).join("")}]);`,
    `export type LiveEvent = z.infer<typeof zLiveEvent>;\nexport type LiveEventOf<Type extends LiveEvent["type"]> = Extract<LiveEvent, { type: Type }>;`,
    topicEvents(topics),
    topicNames(topics),
    `const zEnvelope = z.object({ v: z.int(), type: z.string() });\nconst eventTypes: ReadonlySet<string> = new Set(zLiveEvent.options.map((option) => option.shape.type.value));`,
    READER,
  ].join("\n\n");
}
