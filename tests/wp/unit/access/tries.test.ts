import { describe, expect, it } from "vitest";
import { createLimit, createTries, TooManyTries } from "../../../../lib/wp/access/domain/tries";

describe("counting tries", () => {
  it("says how long a key has to wait, and lets it try again after that", () => {
    const tries = createTries(2);
    expect(tries.take("a", 0)).toBe(0);
    expect(tries.take("a", 100_000)).toBe(0);
    expect(tries.take("a", 400_000)).toBe(200_000);
    expect(tries.take("b", 400_000)).toBe(0);
    expect(tries.take("a", 600_000)).toBe(0);
  });

  it("never refuses a new key because others filled its memory", () => {
    const tries = createTries(1);
    for (let key = 0; key < 10_001; key += 1) tries.take(String(key), 0);
    expect(tries.take("new", 1)).toBe(0);
    expect(tries.take("10000", 1)).toBe(599_999);
  });
});

describe("limiting one email from one place", () => {
  const stopped = new TooManyTries(600_000);

  it("does not lock a person out because a stranger guessed", () => {
    const limit = createLimit({ place: 99, pair: 2, email: 99 });
    expect([1, 2, 3].map(() => limit.take("sara@example.com", "stranger", 0))).toEqual([
      undefined,
      undefined,
      stopped,
    ]);
    expect(limit.take("sara@example.com", "sara", 0)).toBeUndefined();
  });

  it("stops one place that goes through many emails", () => {
    const limit = createLimit({ place: 1, pair: 99, email: 99 });
    expect(limit.take("a@example.com", "stranger", 0)).toBeUndefined();
    expect(limit.take("b@example.com", "stranger", 0)).toEqual(stopped);
  });

  it("stops many places that go for one email", () => {
    const limit = createLimit({ place: 99, pair: 99, email: 1 });
    expect(limit.take("sara@example.com", "one", 0)).toBeUndefined();
    expect(limit.take("sara@example.com", "two", 0)).toEqual(stopped);
  });
});
