import { UNKNOWN_WORD, type Contract, type Field, type LiveEvent, type Scalar } from "./contract.ts";
import { camel, eventName } from "./names.ts";

// The same types as in the client that OpenAPI Generator makes of the routes.
const SCALARS: Readonly<Record<Scalar, string>> = {
  id: "Id",
  time: "Time",
  day: "Day",
  text: "String",
  integer: "Int",
  long: "Long",
  number: "Double",
  boolean: "Boolean",
};

const comment = (indent: string, text: string | undefined): string =>
  text === undefined ? "" : `${indent}/** ${text} */\n`;

function dataClass(name: string, fields: readonly Field[], parent: string): string {
  const properties = fields.map(({ name: wire, type, nullable, description }) => {
    const kotlinType = "named" in type ? type.named : SCALARS[type.scalar];
    const mark = nullable ? "?" : "";
    return `${comment("    ", description)}    @SerialName("${wire}") val ${camel(wire)}: ${kotlinType}${mark},\n`;
  });
  return `@Serializable\ndata class ${name}(\n${properties.join("")})${parent}`;
}

function enumeration(name: string, words: readonly string[]): string {
  const unknown = UNKNOWN_WORD.toUpperCase();
  const cases = [...words, UNKNOWN_WORD].map((word) => `    ${word.toUpperCase()}("${word}"),\n`);
  return [
    comment("", `\`${unknown}\` stands for a word of a newer server.`),
    `@Serializable(with = ${name}Serializer::class)\n`,
    `enum class ${name}(val word: String) {\n${cases.join("")}}\n\n`,
    `internal object ${name}Serializer : KSerializer<${name}> by textSerializer(\n`,
    `    name = "${name}",\n`,
    `    read = { text -> ${name}.entries.find { it.word == text } ?: ${name}.${unknown} },\n`,
    `    write = { it.word },\n)`,
  ].join("");
}

function sender({ type }: LiveEvent): string {
  const name = eventName(type);
  return `/** What the app broadcasts. */\nfun ${name}.toMessage(): JsonObject = liveMessage("${type}", ${name}.serializer(), this)`;
}

function topicNames(topics: Contract["topics"]): string {
  const entries = topics.map(
    ({ name, prefix, id, who }) =>
      `    /** ${who}. */\n    fun ${name}(${camel(id)}: UUID): String = "${prefix}$${camel(id)}"\n`,
  );
  return `object LiveTopic {\n${entries.join("\n")}}`;
}

/** The live events of the Android app. What does not depend on the contract is in `LiveEventReader.kt`. */
export function kotlin({ events, enums, objects, topics }: Contract, header: string): string {
  const serializers = events.map(
    (event) => `    "${event.type}" to ${eventName(event.type)}.serializer(),\n`,
  );
  const imports = [
    "java.util.UUID",
    "kotlinx.serialization.KSerializer",
    "kotlinx.serialization.SerialName",
    "kotlinx.serialization.Serializable",
    "kotlinx.serialization.json.JsonObject",
  ];
  return [
    `// ${header}\n\npackage space.thefive.workplace.api.events`,
    imports.map((name) => `import ${name}`).join("\n"),
    "sealed interface LiveEvent",
    `internal val liveEventSerializers: Map<String, KSerializer<out LiveEvent>> = mapOf(\n${serializers.join("")})`,
    ...events.map(
      (event) =>
        `${comment("", event.description)}${dataClass(eventName(event.type), event.fields, " : LiveEvent")}`,
    ),
    ...events.filter((event) => event.sentByApps).map(sender),
    ...[...objects].map(([name, fields]) => dataClass(name, fields, "")),
    ...[...enums].map(([name, words]) => enumeration(name, words)),
    `${topicNames(topics)}\n`,
  ].join("\n\n");
}
