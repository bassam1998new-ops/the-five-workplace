-- requires-core-contract: 1
-- Workplace's own history, never HR's. HR makes the schema (contract item H3).
create table workplace.schema_migrations (
  version text primary key,
  name text not null,
  checksum text not null,
  applied_at timestamptz not null default now(),
  applied_by text not null,
  core_contract int not null
);

-- No policies: no role but the owner reads or writes the history.
alter table workplace.schema_migrations enable row level security;
