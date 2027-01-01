import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { breakingEventChanges } from "../../../../../scripts/wp/live-events/breaking";
import {
  EVENTS_FILE,
  parseContract,
  type Contract,
  type Field,
} from "../../../../../scripts/wp/live-events/contract";

const contract = parseContract(readFileSync(EVENTS_FILE, "utf8"));

/** The contract with other fields for `msg.delete`. */
const withFields = (change: (fields: readonly Field[]) => readonly Field[]): Contract => ({
  ...contract,
  events: contract.events.map((event) =>
    event.type === "msg.delete" ? { ...event, fields: change(event.fields) } : event,
  ),
});
const replaceSeq = (change: Partial<Field>): Contract =>
  withFields((fields) => fields.map((field) => (field.name === "seq" ? { ...field, ...change } : field)));

describe("breakingEventChanges", () => {
  it.each<[string, Contract, string]>([
    ["a removed field", withFields((fields) => fields.slice(0, 2)), "msg.delete.seq is gone"],
    ["a renamed field", replaceSeq({ name: "number" }), "msg.delete.seq is gone"],
    ["another type", replaceSeq({ type: { scalar: "text" } }), "msg.delete.seq was long and is now text"],
    ["a field that can now be empty", replaceSeq({ nullable: true }), "msg.delete.seq can now be null"],
    [
      "a removed word",
      { ...contract, enums: new Map([...contract.enums, ["AssigneeKind", ["person"]]]) },
      "AssigneeKind agent is gone",
    ],
    [
      "a removed part",
      { ...contract, objects: new Map([["Caller", contract.objects.get("Caller")?.slice(1) ?? []]]) },
      "Caller.person_id is gone",
    ],
  ])("reports %s", (_what, after, change) => {
    expect(breakingEventChanges(contract, after)).toEqual([change]);
  });

  it("reports a removed event, and a topic that no longer carries it", () => {
    const after = {
      ...contract,
      events: contract.events.filter((event) => event.type !== "typing"),
      topics: contract.topics.map((topic) => ({
        ...topic,
        events: topic.events.filter((event) => event !== "typing"),
      })),
    };

    expect(breakingEventChanges(contract, after)).toEqual([
      "typing is gone",
      "wp:chan:<channel_id> typing is gone",
    ]);
  });

  it("allows new events, fields and words", () => {
    const old = {
      ...withFields((fields) => fields.slice(0, 2)),
      enums: new Map([...contract.enums, ["AssigneeKind", ["person"]] as const]),
    };

    expect(breakingEventChanges(old, contract)).toEqual([]);
  });
});
