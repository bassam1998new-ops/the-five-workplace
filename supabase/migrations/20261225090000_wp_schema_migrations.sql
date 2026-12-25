-- requires-core-contract: 1
-- The schema is made only when it is missing: under contract item H3 the migration role already owns
-- it and may not create schemas. The table holds Workplace's own history, never HR's.
do $$
begin
  if to_regnamespace('workplace') is null then
    create schema workplace;
  end if;
end
$$;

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
