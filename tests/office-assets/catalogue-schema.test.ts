import { expect, it } from "vitest";
import { OFFICE, readCatalogue } from "../../scripts/wp/office-kit/catalogue.ts";
import { catalogue, goodKit, ITEM } from "./fixture.ts";

it("accepts the real catalogue", () => {
  expect(readCatalogue(OFFICE).problems).toEqual([]);
});

it("refuses a category the Decorator does not have", async () => {
  const office = await goodKit();
  catalogue(office, [{ ...ITEM, ui_category: "sofas" }]);

  expect(readCatalogue(office).problems).toEqual([
    "catalogue.json: /items/0/ui_category must be equal to one of the allowed values",
  ]);
});
