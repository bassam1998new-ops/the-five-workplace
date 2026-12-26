import { expect, it } from "vitest";
import { sharedColours } from "../../../../scripts/wp/tokens/shared-colours";

it("names the token that is missing instead of leaving a colour out", () => {
  expect(() => sharedColours([], "about")).toThrow(
    "The shared colour butter needs the token color.room.meeting",
  );
});
