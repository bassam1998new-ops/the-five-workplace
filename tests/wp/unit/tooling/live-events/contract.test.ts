import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EVENTS_FILE, parseContract } from "../../../../../scripts/wp/live-events/contract";

const file = readFileSync(EVENTS_FILE, "utf8");

/** The contract file after one change to its text. */
function changed(from: string, to: string): string {
  const text = file.replace(from, to);
  if (text === file) throw new Error(`the contract file does not hold ${from}`);
  return text;
}

describe("parseContract", () => {
  it("reads the fields, the shared types and the topics", () => {
    const { events, enums, objects, topics } = parseContract(file);
    const message = events.find((event) => event.type === "msg.new");

    expect(message?.fields.find((field) => field.name === "seq")).toMatchObject({
      type: { scalar: "long" },
      nullable: false,
    });
    expect(message?.fields.find((field) => field.name === "parent_id")).toMatchObject({
      type: { scalar: "id" },
      nullable: true,
    });
    expect(events.filter((event) => event.sentByApps).map((event) => event.type)).toEqual(["typing"]);
    expect(enums.get("AssigneeKind")).toEqual(["person", "agent"]);
    expect(objects.get("Caller")?.map((field) => field.name)).toEqual(["person_id", "name", "avatar_key"]);
    expect(topics[0]).toMatchObject({ name: "org", prefix: "wp:org:", id: "org_id" });
  });

  it.each([
    [
      "a keyword the generators do not know",
      '"v": { "const": 1 }',
      '"v": { "const": 1, "default": 1 }',
      "default",
    ],
    [
      "a field that may be left out",
      '"required": ["office_id", "layout_version"]',
      '"required": ["office_id"]',
      "required",
    ],
    [
      "a type the generators do not know",
      '"type": "integer", "format": "int64"',
      '"type": "string", "format": "int64"',
      "string int64",
    ],
    ["an event under another name", '{ "const": "msg.new" }', '{ "const": "msg.old" }', "msg.new"],
    ["an event that is not listed", '{ "$ref": "#/$defs/msg.edit" },', "", "oneOf"],
    ["an event without a topic", '"msg.edit", ', "", "x-wp-topics"],
    ["a shared type that does not exist", "#/$defs/CallStatus", "#/$defs/CallMood", "shared type"],
    [
      "a time in an event that apps send",
      '"description": "A new message in the channel (#45). Fetch the whole message by id.",',
      '"description": "", "x-wp-sent-by": "apps",',
      "msg.new.seq",
    ],
    ["a word the apps use themselves", '"idle"', '"unknown"', "CallStatus"],
  ])("refuses %s", (_what, from, to, message) => {
    expect(() => parseContract(changed(from, to))).toThrow(message);
  });
});
