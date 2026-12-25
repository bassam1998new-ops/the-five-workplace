import { describe, expect, it } from "vitest";
import { double } from "./double.ts";

describe("double", () => {
  it("doubles", () => {
    expect(double(2)).toBe(4);
  });
});
