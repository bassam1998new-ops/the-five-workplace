import { expect, it } from "vitest";
import { OFFICE, readCatalogue } from "../../scripts/wp/office-kit/catalogue.ts";
import { catalogue, goodKit, ITEM, write } from "./fixture.ts";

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

it.each([
  ["/items/0", { ...ITEM, tri_budet: 10 }],
  ["/items/0/name", { ...ITEM, name: { ...ITEM.name, fr: "Parquet" } }],
])("refuses a field it does not know in %s", async (where, item) => {
  const office = await goodKit();
  catalogue(office, [item]);

  expect(readCatalogue(office).problems).toEqual([
    `catalogue.json: ${where} must NOT have additional properties`,
  ]);
});

it("refuses a field it does not know beside the items", async () => {
  const office = await goodKit();
  write(office, "kit/catalogue.json", JSON.stringify({ version: 1, items: [], extra: true }));

  expect(readCatalogue(office).problems).toEqual(["catalogue.json:  must NOT have additional properties"]);
});
