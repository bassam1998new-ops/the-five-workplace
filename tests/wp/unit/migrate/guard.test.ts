import { describe, expect, it } from "vitest";
import { refusals, viewsOf } from "../../../../scripts/wp/migrate/guard";

const routine = (body: string, language = "plpgsql") =>
  `create function workplace.f() returns void language ${language} security definer set search_path = '' as $fn$ ${body} $fn$;`;

describe("the schema guard allows", () => {
  it.each([
    "do $$ begin if to_regnamespace('workplace') is null then create schema workplace; end if; end $$;",
    "create table if not exists workplace.t (person_id uuid references core.people(id) on delete cascade on update cascade);",
    "create unique index if not exists t_i on workplace.t (a); drop index workplace.t_i;",
    "alter table workplace.t enable row level security; alter table only workplace.t drop column a, drop constraint c;",
    "create policy p on workplace.t for update using (org_id = (select core.current_org()));",
    "create or replace view workplace_api.v with (security_invoker = true) as select * from workplace.t;",
    "create trigger g before insert or update of a or delete on workplace.t for each row execute function workplace.f();",
    "create type workplace.kind as enum ('drop table core.x'); -- drop table core.x\n/* /* nested */ drop table core.y */",
    "grant select, insert, update, delete on table workplace.t to authenticated; grant usage on schema workplace to anon;",
    "revoke all on all functions in schema workplace from public; grant execute on function workplace.f(uuid, text) to service_role;",
    "comment on column workplace.t.a is 'x'; comment on policy p on workplace.t is 'y';",
    "insert into workplace.t (a) values (1) on conflict (a) do update set a = 2; update workplace.t set a = 1; truncate workplace.t;",
    routine("begin perform core.grant_access(1); select a from workplace.t for no key update; end"),
    routine("select 1", "sql"),
    routine(
      "begin for r in select a from workplace.t for update loop end loop; select a from workplace.t for update skip locked; end",
    ),
    "create table workplace.t (a text default $$x$$); /* it's fine */",
    "alter table workplace.t alter column a drop default, alter column b drop not null; alter type workplace.k drop attribute a;",
    "grant create on schema workplace to anon; revoke grant option for select on workplace.t from anon;",
    "alter function workplace.f() security definer set search_path = '';",
    "create schema if not exists workplace; grant execute on function workplace.f() to anon; revoke execute on function workplace.f() from public;",
    "alter function workplace.f() set search_path to ''; alter table workplace.t enable row level security, force row level security;",
    routine(
      "declare a int; b text := 'x'; begin a := 1; b = 'y'; c.d[1] := 2; select 1 into a; <<l>> for r in select 1 loop null; end loop; end",
    ),
    routine(
      "begin if a then return query select 1; elsif b then raise exception 'no'; else perform 1; end if; exception when others then null; end",
    ),
    "do $$ begin create type workplace.k as enum ('a'); exception when duplicate_object then null; end $$;",
  ])("%s", (sql) => {
    expect(refusals(sql)).toEqual([]);
  });
});

const REFUSED = [
  "truncate workplace.t cascade;",
  "drop table workplace.t cascade;",
  "alter table workplace.t drop column a cascade;",
  routine("begin drop schema workplace cascade; end"),
  "create function workplace.f() returns void language sql security definer as $$ select 1 $$;",
  "alter function workplace.f() security definer;",
  "alter function workplace.f() external security definer;",
  "create schema workplace create table core.t (a int);",
  "create schema x create table core.t (a int);",
  "create schema x grant select on core.people to anon;",
  "select * into core.t from core.people;",
  "create table workplace.a as select * into core.t from core.people;",
  routine("select * into core.t from core.people", "sql"),
  routine("begin select * into core.t from core.people; end"),
  routine("begin select 1 into strict core.t; end"),
  routine("begin atomic insert into core.t values (1); end", "sql"),
  "create procedure workplace.p() language sql begin atomic update core.people set a = 1; end;",
  "alter table workplace.t add column a int drop table core.t;",
  "create table workplace.t (a int) drop table core.t;",
  "insert into workplace.t values (1) drop table core.t;",
  "grant select on workplace.t to anon drop table core.t;",
  routine("begin null drop table core.t; end"),
  routine("select 1 create table core.t (a int)", "sql"),
  "create table core.t (id int);",
  "alter table public.orgs add column a int;",
  "drop table workplace.t, core.people;",
  "create table t (id int);",
  'create table "Workplace".t (id int);',
  'drop table "core"."people";',
  "DrOp/**/TaBlE/* x */core . people;",
  "create table workplace.a (b text default $$ ' $$); drop table core.x; -- '",
  "create table workplace.a (b text default E'\\''); drop table core.x; -- '",
  'drop table U&"\\0063ore".people;',
  "insert into core.events (id) values (1);",
  "update core.people set full_name = 'x';",
  "update only hr.t set a = 1;",
  "delete from auth.users;",
  "truncate table storage.objects;",
  "create table workplace.a as with gone as (delete from core.people returning *) select * from gone;",
  "grant select on core.people to anon;",
  "grant usage on schema workplace, core to anon;",
  "grant select on all tables in schema public to anon;",
  "grant workplace_migrator to anon;",
  "alter default privileges in schema workplace grant select on tables to anon;",
  "create trigger g after insert on core.people for each row execute function workplace.f();",
  "create policy p on public.orgs using (true);",
  "create index on core.people (id);",
  "comment on table core.people is 'x';",
  "create schema core;",
  "alter schema workplace rename to core;",
  "create extension pgcrypto;",
  "alter table workplace.t set schema public;",
  "create table workplace.p partition of core.events default;",
  "create table workplace.p () inherits (core.events);",
  "select set_config('search_path', 'core', true);",
  "set search_path = core; drop table people;",
  "commit; vacuum;",
  "do $$ begin execute 'drop table core.people'; end $$;",
  "do $$ begin if true then drop table core.people; end if; end $$;",
  "do 'begin drop table core.people; end';",
  routine("delete from core.people", "sql"),
  routine("begin execute format('drop table %I.t', 'core'); end"),
  routine("1", "plpython3u"),
  "create function workplace.f() returns void language sql set search_path = 'core' as $$ select 1 $$;",
  "create function workplace.f() returns void language sql begin atomic delete from core.people; end;",
  "create table workplace.a (b text default 'never closed);",
  "/* never closed",
  "/* ' */ drop table core.x; /* ' */",
  "create table workplace.a (b int); $é$ ' $é$; drop table core.x; --'",
  "create table workplace.a (b int)); drop table core.x;",
  'select "set_config"(1);',
  'create table workplace.a (b int default "set_config"(1));',
  "create function workplace.f() returns void language sql set search_path = '', core as $$ select 1 $$;",
  "do language plpgsql 'begin drop table core.people; end';",
  routine("begin do $x$ begin execute 'x'; end $x$; end"),
  routine("begin open c for update core.people set a = 1 returning a; end"),
  routine("begin for r in select 1 as drop from workplace.a loop drop table core.x; end loop; end"),
  routine("begin if a.grant on workplace.t then drop table core.x; end if; end"),
  "create schema workplace grant select on core.people to anon;",
  "create schema workplace authorization postgres grant all on core.people to anon;",
  "create schema if not exists workplace create table workplace.t (a int);",
  "create function workplace.f() returns void language sql set role = 'postgres' as $$ select 1 $$;",
  "create function workplace.f() returns void language sql set search_path = '' set role to postgres as $$ select 1 $$;",
  "alter function workplace.f() reset all;",
  "alter function workplace.f() reset search_path;",
  "alter function workplace.f() set search_path from current;",
  "alter procedure workplace.p() set statement_timeout = 0;",
  "create view workplace.v as select * from core.people; delete from workplace.v;",
  "create or replace view workplace_api.v as select 1; update workplace_api.v set a = 1;",
  "alter table workplace.t disable row level security;",
  "alter table workplace.t no force row level security;",
  "alter table workplace.t owner to postgres;",
  "create table workplace.a as execute p;",
  "do $$ begin set local role postgres; end $$;",
  routine("set local role postgres"),
  routine("set local role postgres", "sql"),
  routine("set session authorization postgres"),
  routine("set session authorization postgres", "sql"),
  routine("refresh materialized view core.v"),
  routine("refresh materialized view core.v", "sql"),
  routine("lock table core.people"),
  routine("lock table core.people", "sql"),
  routine("security label on table core.people is 'x'"),
  routine("security label on table core.people is 'x'", "sql"),
  routine("reassign owned by a to b"),
  routine("reassign owned by a to b", "sql"),
  routine("import foreign schema x from server s into core"),
  routine("import foreign schema x from server s into core", "sql"),
  routine("select * into core.x from core.people", "sql"),
  routine("with a as (select 1) select * into workplace.x from a", "sql"),
  routine("declare c cursor for select 1", "sql"),
  routine("begin declare a int; begin set role postgres; end; end"),
  routine("declare a int; begin reset role; end"),
  routine("begin if x then lock table core.people; end if; end"),
  routine("begin explain analyze refresh materialized view core.v; end"),
  routine("begin execute function || x; end"),
];

describe("the schema guard refuses", () => {
  it.each(REFUSED)("%s", (sql) => {
    expect(refusals(sql)).not.toEqual([]);
  });
});

describe("views of other files", () => {
  it("are not written to either", () => {
    const views = new Set(viewsOf("create materialized view if not exists workplace.people as select 1;"));

    expect([...views]).toEqual(["workplace.people"]);
    expect(refusals("insert into workplace.people values (1);", views)).not.toEqual([]);
    expect(refusals("insert into workplace.other values (1);", views)).toEqual([]);
    expect(viewsOf("do $$ begin create view workplace.v as select 1; end $$;")).toEqual(["workplace.v"]);
  });
});
