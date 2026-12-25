import { describe, expect, it } from "vitest";
import { label } from "./label.ts";

describe("label", () => {
  it("names an empty count", () => {
    expect(label(0)).toBe("none");
  });
});
