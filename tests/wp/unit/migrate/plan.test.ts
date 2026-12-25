import { describe, expect, it } from "vitest";
import { assertContract, migrations, pending } from "../../../../scripts/wp/migrate/plan";

const FIRST = "20260101000000_wp_first.sql";
const SECOND = "20260102000000_wp_second.sql";
const sql = (contract: number) => `-- requires-core-contract: ${String(contract)}\nselect 1;\n`;
const files = () =>
  new Map([
    [SECOND, sql(2)],
    [FIRST, sql(1)],
  ]);

describe("the migration plan", () => {
  it("reads the files in name order and applies the ones the history lacks", () => {
    const all = migrations(files());

    expect(all.map((one) => [one.name, one.contract])).toEqual([
      ["first", 1],
      ["second", 2],
    ]);
    expect(pending(all, []).map((one) => one.file)).toEqual([FIRST, SECOND]);
    expect(pending(all, all.slice(0, 1)).map((one) => one.file)).toEqual([SECOND]);
  });

  it("stops on a changed or removed file", () => {
    const all = migrations(files());

    expect(() => {
      pending(all, [{ version: "20260101000000", checksum: "old" }]);
    }).toThrow("was changed after");
    expect(() => {
      pending(all, [{ version: "20250101000000", checksum: "old" }]);
    }).toThrow("has no file");
  });

  it.each([
    ["first.sql", sql(1), "is not named"],
    [FIRST, "select 1;\n-- requires-core-contract: 1\n", "does not start with"],
    [FIRST, "-- requires-core-contract: x\n", "does not start with"],
  ])("refuses the file %s holding %j", (file, text, reason) => {
    expect(() => migrations(new Map([[file, text]]))).toThrow(reason);
  });

  it("refuses two files of one version", () => {
    const twins = new Map([
      [FIRST, sql(1)],
      ["20260101000000_wp_other.sql", sql(1)],
    ]);

    expect(() => migrations(twins)).toThrow("Two migrations");
  });
});

describe("what stops a whole run", () => {
  it("refuses a file older than the newest applied one", () => {
    const all = migrations(files());

    expect(() => {
      pending(all, all.slice(1));
    }).toThrow(`${FIRST} is older than the applied migration 20260102000000; rename it with a new date`);
  });

  it.each([Number.NaN, 0, -1, 1.5, Number.POSITIVE_INFINITY])(
    "stops when the database says %s",
    (database) => {
      expect(() => {
        assertContract(migrations(files()), database);
      }).toThrow("not a whole number");
      expect(() => {
        assertContract([], database);
      }).toThrow("not a whole number");
    },
  );

  it("applies nothing when one file needs a newer core", () => {
    const all = migrations(files());

    expect(() => {
      assertContract(all, 2);
    }).not.toThrow();
    expect(() => {
      assertContract(all, 1);
    }).toThrow(
      new Error(
        `Workplace migration ${SECOND} needs core contract 2; database has 1. Land the core change first (the-five-hr repo).`,
      ),
    );
  });
});
