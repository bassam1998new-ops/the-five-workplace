-- The throwaway databases of the tests in this folder, one for each file, so they can run together.
-- HR's core is private code: what stands here is a small stand-in, written from the contract
-- (docs/requests/hr-core-contract.md). It has no core.contract_version(): the tests name a number.
create role workplace_migrator login password 'throwaway';
create role wp_dbos_worker login password 'throwaway';
create role anon;
create role authenticated;
create role service_role;
create database wp_test;

\connect wp_test
create schema workplace authorization workplace_migrator;
create schema workplace_api authorization workplace_migrator;
create schema wp_dbos authorization wp_dbos_worker;

create schema core;
create table public.orgs (id uuid primary key default gen_random_uuid(), owner_person_id uuid);
create table core.people (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  user_id uuid not null default gen_random_uuid(),
  state text not null default 'active'
);
create table core.org_products (org_id uuid not null, product text not null, primary key (org_id, product));
create table core.product_access (
  person_id uuid not null references core.people (id) on delete cascade,
  product text not null,
  role text not null,
  revoked_at timestamptz,
  primary key (person_id, product)
);
create table core.group_members (group_id uuid not null, org_id uuid not null, person_id uuid not null, is_lead boolean not null);

create function core.caller() returns uuid language sql stable as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::json ->> 'sub')::uuid
$$;
create function core.current_org() returns uuid language sql stable security definer set search_path = '' as $$
  select p.org_id from core.people p
   where p.user_id = core.caller() and p.state = 'active'
     and p.org_id = (nullif(current_setting('request.headers', true), '')::json ->> 'x-workplace-id')::uuid
$$;
create function core.my_person(p_org uuid) returns uuid language sql stable security definer set search_path = '' as $$
  select p.id from core.people p where p.org_id = p_org and p.user_id = core.caller() and p.state = 'active'
$$;
create function core.person_org(p_person uuid) returns uuid language sql stable security definer set search_path = '' as $$
  select p.org_id from core.people p where p.id = p_person
$$;
create function core.has_product(p_org uuid, p_product text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from core.org_products o where o.org_id = p_org and o.product = p_product)
$$;
create function core.has_access(p_person uuid, p_product text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from core.product_access a join core.people p on p.id = a.person_id
     where p.id = p_person and p.state = 'active' and a.product = p_product and a.revoked_at is null
       and core.has_product(p.org_id, p_product))
$$;
create function core.is_owner(p_org uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.orgs o where o.id = p_org and o.owner_person_id = core.my_person(p_org))
$$;
create function core.my_role(p_org uuid, p_product text) returns text language sql stable security definer set search_path = '' as $$
  select a.role from core.product_access a
   where a.person_id = core.my_person(p_org) and a.product = p_product and core.has_access(a.person_id, p_product)
$$;
create function core.leads_group(p_org uuid, p_group uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from core.group_members g
     where g.org_id = p_org and g.group_id = p_group and g.is_lead and g.person_id = core.my_person(p_org))
$$;

revoke all on all functions in schema core from public;
grant usage on schema core, public to workplace_migrator;
grant usage on schema core to authenticated;
grant references (id) on core.people, public.orgs to workplace_migrator;
grant execute on all functions in schema core to workplace_migrator;
grant execute on function core.current_org(), core.my_person(uuid) to authenticated;

\connect postgres
create database wp_access template wp_test;
