import { expect, it } from "vitest";
import { tidyEmail } from "../../../../lib/wp/shared/email";

it.each([
  [" Sara@Example.COM ", "sara@example.com"],
  ["sara", undefined],
  ["sara@example", undefined],
  ["", undefined],
])("tidies %j to %j", (typed, email) => {
  expect(tidyEmail(typed)).toBe(email);
});
