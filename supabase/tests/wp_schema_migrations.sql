begin;
create extension if not exists pgtap;
select plan(5);

select columns_are(
  'workplace', 'schema_migrations',
  array['version', 'name', 'checksum', 'applied_at', 'applied_by', 'core_contract']
);
select col_is_pk('workplace', 'schema_migrations', 'version', 'a version is recorded once');
select is(
  (select count(*)::int from information_schema.columns
    where table_schema = 'workplace' and table_name = 'schema_migrations' and is_nullable = 'YES'),
  0, 'no column may be empty'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'workplace.schema_migrations'::regclass),
  'row level security is on'
);
select is(
  (select count(*)::int from pg_policies where schemaname = 'workplace' and tablename = 'schema_migrations'),
  0, 'there are no policies'
);

select * from finish();
rollback;
