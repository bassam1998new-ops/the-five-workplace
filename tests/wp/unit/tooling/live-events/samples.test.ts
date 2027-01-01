import { readFileSync } from "node:fs";
import { Ajv2020 } from "ajv/dist/2020.js";
import { describe, expect, it } from "vitest";
import {
  liveTopics,
  readLiveEvent,
  zLiveEvent,
  type LiveEventOf,
} from "../../../../../lib/wp/api/generated/live-events.gen";

interface Sample {
  readonly good: { readonly v: 1; readonly type: string; readonly data: Readonly<Record<string, unknown>> };
  /** The fields that replace those of the good one. */
  readonly bad: Readonly<Record<string, unknown>>;
}

const json = (path: string): object => JSON.parse(readFileSync(path, "utf8")) as object;
const samples = Object.entries(json("openapi/workplace-events.v1.samples.json") as Record<string, Sample>);
const broken = ({ good, bad }: Sample) => ({ ...good, data: { ...good.data, ...bad } });

const ajv = new Ajv2020({
  allowUnionTypes: true,
  formats: { uuid: true, date: true, int64: true, "date-time": (text) => !Number.isNaN(Date.parse(text)) },
});
ajv.addVocabulary(["x-wp-topics", "x-wp-sent-by"]);
const schemaAccepts = ajv.compile(json("openapi/workplace-events.v1.json"));

describe("the live event samples", () => {
  it("has one for every event", () => {
    const events = zLiveEvent.options.map((option) => option.shape.type.value);

    expect(samples.map(([type]) => type)).toEqual(events);
  });

  it.each(samples)("%s: the good one is read, the bad one is refused", (_type, sample) => {
    expect(readLiveEvent(sample.good)).toEqual(sample.good);
    expect(() => readLiveEvent(broken(sample))).toThrow();
  });

  it.each(samples)("%s: the contract file agrees", (_type, sample) => {
    expect(schemaAccepts(sample.good)).toBe(true);
    expect(schemaAccepts(broken(sample))).toBe(false);
  });
});

describe("readLiveEvent", () => {
  const callState = (status: unknown) => ({ v: 1, type: "call.state", data: { status } });

  it("ignores an event or a version it does not know", () => {
    expect(readLiveEvent({ v: 1, type: "msg.sparkle", data: {} })).toBeNull();
    expect(readLiveEvent({ ...callState("live"), v: 2 })).toBeNull();
  });

  it("refuses a payload that is no event", () => {
    expect(() => readLiveEvent({ type: "call.state" })).toThrow();
  });

  it("reads a word of a newer server as unknown", () => {
    expect(readLiveEvent(callState("on_hold"))).toEqual(callState("unknown"));
  });

  it("leaves out a field of a newer server", () => {
    const event = { v: 1, type: "call.state", data: { status: "live", mood: "good" }, id: "1" };

    expect(readLiveEvent(event)).toEqual(callState("live"));
  });
});

describe("liveTopics", () => {
  it("writes the topic of SPEC.md section 7", () => {
    const person = "018f3a5c-1005-7000-8000-000000000005";
    const typing: LiveEventOf<"typing"> = { v: 1, type: "typing", data: { person_id: person } };

    expect(liveTopics.person(person)).toBe(`wp:user:${person}`);
    expect(readLiveEvent(typing)).toEqual(typing);
  });
});
