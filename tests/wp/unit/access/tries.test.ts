import { describe, expect, it } from "vitest";
import { createLimit, createTries } from "../../../../lib/wp/access/domain/tries";

describe("counting tries", () => {
  it("lets a key try again ten minutes later", () => {
    const tries = createTries(1);
    expect(tries.take("a", 0)).toBe(true);
    expect(tries.take("a", 599_999)).toBe(false);
    expect(tries.take("b", 599_999)).toBe(true);
    expect(tries.take("a", 600_000)).toBe(true);
  });

  it("never refuses a new key because others filled its memory", () => {
    const tries = createTries(1);
    for (let key = 0; key < 10_001; key += 1) tries.take(String(key), 0);
    expect(tries.take("new", 1)).toBe(true);
    expect(tries.take("10000", 1)).toBe(false);
  });
});

describe("limiting one email from one place", () => {
  it("does not lock a person out because a stranger guessed", () => {
    const limit = createLimit({ place: 99, pair: 2, email: 99 });
    expect([1, 2, 3].map(() => limit.take("sara@example.com", "stranger", 0))).toEqual([true, true, false]);
    expect(limit.take("sara@example.com", "sara", 0)).toBe(true);
  });

  it("stops one place that goes through many emails", () => {
    const limit = createLimit({ place: 1, pair: 99, email: 99 });
    expect(limit.take("a@example.com", "stranger", 0)).toBe(true);
    expect(limit.take("b@example.com", "stranger", 0)).toBe(false);
  });

  it("stops many places that go for one email", () => {
    const limit = createLimit({ place: 99, pair: 99, email: 1 });
    expect(limit.take("sara@example.com", "one", 0)).toBe(true);
    expect(limit.take("sara@example.com", "two", 0)).toBe(false);
  });
});
