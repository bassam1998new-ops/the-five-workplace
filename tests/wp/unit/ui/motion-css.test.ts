import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// A media block with up to two levels of blocks inside it, which is as deep as this stylesheet goes.
const GUARDED = /@media \(prefers-reduced-motion: no-preference\) \{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}/gu;
const MOVEMENT = /(?:animation|transition)[\w-]*\s*:/u;

it("starts no movement for a reader who asks for less", () => {
  const css = readFileSync("app/wp/motion.css", "utf8");

  expect(css).toMatch(MOVEMENT);
  expect(css.replaceAll(GUARDED, "")).not.toMatch(MOVEMENT);
});
