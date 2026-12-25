import { describe, expect, it } from "vitest";
import { mapLimited } from "../../scripts/quality/lib/limited.ts";

const ITEMS = Array.from({ length: 20 }, (_, index) => index);
const nextTurn = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));
async function turns(count: number): Promise<void> {
  for (let turn = 0; turn < count; turn += 1) await nextTurn();
}

describe("mapLimited", () => {
  it("handles every item, in order, never more than the limit at once", async () => {
    let running = 0;
    let most = 0;
    const results = await mapLimited(ITEMS, 8, async (item) => {
      running += 1;
      most = Math.max(most, running);
      // Later items finish first, so the order of the results cannot come from the order of finishing.
      await turns(8 - (item % 8));
      running -= 1;
      return item * 2;
    });

    expect(results).toEqual(ITEMS.map((item) => item * 2));
    expect(most).toBe(8);
  });

  it("fails as a whole when one item fails, and starts nothing after it", async () => {
    const started: number[] = [];
    const run = mapLimited(ITEMS, 4, async (item) => {
      started.push(item);
      await nextTurn();
      if (item === 1) throw new Error("registry answered HTTP 500");
      return item;
    });

    await expect(run).rejects.toThrow("HTTP 500");
    await turns(ITEMS.length);
    expect(started.length).toBeLessThan(8);
  });

  it("gives nothing for nothing", async () => {
    await expect(mapLimited([], 8, () => Promise.resolve(1))).resolves.toEqual([]);
  });
});
