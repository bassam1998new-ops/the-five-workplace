-- requires-core-contract: 1

-- ruleid: wp-no-core-sql-write
insert into core.people (id) values (1);

-- ruleid: wp-no-core-sql-write
UPDATE "core".people set id = 2;

-- ruleid: wp-no-core-sql-write
delete from core.people where id = 2;

-- ok: wp-no-core-sql-write
insert into workplace.notes (id) select id from core.people;

create function workplace.bad() returns void language sql
-- ruleid: wp-definer-search-path
security definer
as $$ select 1 $$;

create function workplace.good() returns void language sql
-- ok: wp-definer-search-path
security definer set search_path = ''
as $$ select 1 $$;
