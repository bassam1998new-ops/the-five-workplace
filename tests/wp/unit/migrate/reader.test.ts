import { describe, expect, it } from "vitest";
import { statements, tokens } from "../../../../scripts/wp/migrate/sql";
import { createdView, named, skip, targets, word, writes } from "../../../../scripts/wp/migrate/targets";

const read = (sql: string) => statements(tokens(sql))[0] ?? [];
const full = (names: readonly { schema: string; object: string }[]) =>
  names.map((one) => `${one.schema}.${one.object}`);
const changed = (sql: string) => targets(read(sql)).map((names) => (names === null ? null : full(names)));

describe("reading SQL", () => {
  it("tells code from comments and quoted text", () => {
    const sql = `Select "A;b", 'c;d', $$e;f$$ /* ; /* ; */ */ -- ;\n from x`;

    expect(tokens(sql).map((token) => token.text)).toEqual([
      "select",
      "A;b",
      ",",
      "c;d",
      ",",
      "e;f",
      "from",
      "x",
    ]);
    expect(statements(tokens("a; (b; c); d"))).toHaveLength(3);
  });

  it.each(["'open", "/* open", "a)", "(a", 'U&"x"'])("gives up on %s", (sql) => {
    expect(() => {
      statements(tokens(sql));
    }).toThrow();
  });
});

describe("what a statement changes", () => {
  it("never takes a quoted name for a word of the language", () => {
    const s = read('if not exists "drop"');

    expect([word(s, 0), word(s, 3), named(s, 3), skip(s, 0)]).toEqual(["if", "", true, 3]);
  });

  it.each([
    ["create table if not exists a.t (x int)", [["a.t"]]],
    ["drop table a.t, u cascade", [["a.t", ".u"]]],
    ["create unique index i on only a.t (x)", [["a.t"]]],
    ["grant select on a.t, b.u to r", [["a.t", "b.u"]]],
    ["grant usage on schema a, b to r", [["a.", "b."]]],
    ["comment on table a.t is 'x'", [["a.t"]]],
    ["create rule r as on insert to a.t do nothing", [null]],
    ["with d as (delete from a.t) update only b.u set x = 1", [["a.t"], ["b.u"]]],
    ["select x from a.t for update", []],
  ])("%s", (sql, expected) => {
    expect(changed(sql)).toEqual(expected);
  });

  it("names the rows written and the views made", () => {
    expect(full(writes(read("insert into a.t (x) values (1) on conflict do update set x = 2")))).toEqual([
      "a.t",
    ]);
    expect(createdView(read("create or replace recursive view a.v (x) as select 1"))).toBe("a.v");
    expect(createdView(read("create materialized view if not exists a.m as select 1"))).toBe("a.m");
    expect(createdView(read("drop view a.v"))).toBeNull();
    expect(createdView(read("select 1"))).toBeNull();
  });
});
