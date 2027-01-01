-- What would let data out of Workplace's schemas. Every row is a fault; the list must be empty.
with ours as (select oid, nspname from pg_namespace where nspname in ('workplace', 'workplace_api'))
select 'table without row level security' as problem, c.oid::regclass::text as object
  from pg_class c join ours on ours.oid = c.relnamespace
 where c.relkind in ('r', 'p') and not c.relrowsecurity
union all
select 'open table without a policy', c.oid::regclass::text
  from pg_class c join ours on ours.oid = c.relnamespace
 where c.relkind in ('r', 'p')
   and has_table_privilege('authenticated', c.oid, 'select')
   and not exists (select 1 from pg_policy p where p.polrelid = c.oid)
union all
select 'view that skips row level security', c.oid::regclass::text
  from pg_class c join ours on ours.oid = c.relnamespace
 where c.relkind = 'm'
    or (c.relkind = 'v' and not coalesce(c.reloptions @> array['security_invoker=true'], false))
union all
select r.role || ' may write', c.oid::regclass::text
  from pg_class c join ours on ours.oid = c.relnamespace
 cross join (values ('anon'), ('authenticated')) as r (role)
 where c.relkind in ('r', 'p', 'v')
   and has_table_privilege(r.role, c.oid, 'insert, update, delete, truncate')
union all
select 'security definer without an empty search_path', p.oid::regprocedure::text
  from pg_proc p join ours on ours.oid = p.pronamespace
 where p.prosecdef and not coalesce(p.proconfig @> array['search_path=""'], false)
union all
select 'function open to everybody', p.oid::regprocedure::text
  from pg_proc p join ours on ours.oid = p.pronamespace
 where has_function_privilege('anon', p.oid, 'execute');
