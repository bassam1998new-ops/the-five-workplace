import { UNKNOWN_WORD, type Contract, type Field, type LiveEvent, type Scalar } from "./contract.ts";
import { camel, eventName } from "./names.ts";

// Ids stay text, as in the client that Apple's generator makes of the routes.
const SCALARS: Readonly<Record<Scalar, string>> = {
  id: "String",
  time: "Date",
  day: "String",
  text: "String",
  integer: "Int",
  long: "Int64",
  number: "Double",
  boolean: "Bool",
};

const comment = (indent: string, text: string | undefined): string =>
  text === undefined ? "" : `${indent}/// ${text}\n`;
const caseName = (event: LiveEvent): string => camel(event.type);

function swiftType({ type, nullable }: Field): string {
  return `${"named" in type ? type.named : SCALARS[type.scalar]}${nullable ? "?" : ""}`;
}

function structure(name: string, fields: readonly Field[], conforms: string): string {
  const parameters = fields.map((field) => `${camel(field.name)}: ${swiftType(field)}`).join(", ");
  return [
    `public struct ${name}: ${conforms}, Equatable, Sendable {\n`,
    ...fields.map(
      (field) =>
        `${comment("    ", field.description)}    public let ${camel(field.name)}: ${swiftType(field)}\n`,
    ),
    `\n    public init(${parameters}) {\n`,
    ...fields.map((field) => `        self.${camel(field.name)} = ${camel(field.name)}\n`),
    "    }\n\n    enum CodingKeys: String, CodingKey {\n",
    ...fields.map((field) => `        case ${camel(field.name)} = "${field.name}"\n`),
    "    }\n}",
  ].join("");
}

function enumeration(name: string, words: readonly string[]): string {
  const cases = [...words, UNKNOWN_WORD].map((word) => `    case ${camel(word)} = "${word}"\n`);
  return [
    comment("", `\`${UNKNOWN_WORD}\` stands for a word of a newer server.`),
    `public enum ${name}: String, Decodable, CaseIterable, Sendable {\n${cases.join("")}\n`,
    "    public init(from decoder: any Decoder) throws {\n",
    `        self = Self(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .${UNKNOWN_WORD}\n`,
    "    }\n}",
  ].join("");
}

function eventStructure(event: LiveEvent): string {
  const conforms = event.sentByApps ? "Codable" : "Decodable";
  return `${comment("", event.description)}${structure(eventName(event.type), event.fields, conforms)}`;
}

function sender({ type }: LiveEvent): string {
  return [
    `extension ${eventName(type)} {\n`,
    "    /// What the app broadcasts.\n",
    `    public var message: LiveMessage<Self> { LiveMessage(type: "${type}", data: self) }\n}`,
  ].join("");
}

function events(list: readonly LiveEvent[]): string {
  const reads = list.map(
    (event) =>
      `        case "${event.type}": event = .${caseName(event)}(try container.decode(${eventName(event.type)}.self, forKey: .data))\n`,
  );
  return [
    "public enum LiveEvent: Equatable, Sendable {\n",
    ...list.map((event) => `    case ${caseName(event)}(${eventName(event.type)})\n`),
    "}\n\n",
    "struct LiveEnvelope: Decodable {\n    let event: LiveEvent?\n\n",
    "    enum CodingKeys: String, CodingKey { case v, type, data }\n\n",
    "    init(from decoder: any Decoder) throws {\n",
    "        let container = try decoder.container(keyedBy: CodingKeys.self)\n",
    "        let type = try container.decode(String.self, forKey: .type)\n",
    "        guard try container.decode(Int.self, forKey: .v) == 1 else {\n",
    "            event = nil\n            return\n        }\n",
    "        switch type {\n",
    ...reads,
    "        default: event = nil\n        }\n    }\n}",
  ].join("");
}

function topicNames(topics: Contract["topics"]): string {
  const entries = topics.map(
    ({ name, prefix, id, who }) =>
      `    /// ${who}.\n    public static func ${name}(_ ${camel(id)}: String) -> String { "${prefix}\\(${camel(id)})" }\n`,
  );
  return `public enum LiveTopic {\n${entries.join("")}}`;
}

/** The live events of the iPhone app. What does not depend on the contract is in `LiveEventReader.swift`. */
export function swift(contract: Contract, header: string): string {
  return [
    `// ${header}\n\nimport Foundation`,
    events(contract.events),
    ...contract.events.map(eventStructure),
    ...contract.events.filter((event) => event.sentByApps).map(sender),
    ...[...contract.objects].map(([name, fields]) => structure(name, fields, "Decodable")),
    ...[...contract.enums].map(([name, words]) => enumeration(name, words)),
    `${topicNames(contract.topics)}\n`,
  ].join("\n\n");
}
