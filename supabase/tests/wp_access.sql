begin;
\ir helpers/people.psql
select plan(31);

do $$ begin perform workplace.ensure_member_settings(person_id) from wp_test.people; end $$;

set local role authenticated;

select wp_test.become('owner');
select is(workplace.my_role(), 'owner', 'the owner has their role');
select is((select count(*)::int from workplace.member_settings), 5, 'the owner sees their company only');
select ok(workplace.can('workspace.export'), 'the owner may do what the list allows');
select ok(workplace.can('person.mark_left'), 'without The Five HR the owner marks who left');
select ok(not workplace.can('hr.request'), 'without The Five HR nobody asks for time off');
select ok(not workplace.can('message.post'), 'what needs a channel is refused until there are channels');
select throws_ok('select workplace.can(''fly'')', '22023', 'WP_UNKNOWN_ACTION:fly', 'an unknown action is a fault');
select wp_test.become('team_lead');
select is(workplace.my_role(), 'team_lead', 'the team lead has their role');
select is((select count(*)::int from workplace.member_settings), 5, 'the team lead sees their company');
select ok(workplace.leads_group(current_setting('wp_test.group')::uuid), 'the team lead leads their team');
select ok(not workplace.leads_group(gen_random_uuid()), 'the team lead does not lead another team');
select ok(workplace.can('team.manage', current_setting('wp_test.group')::uuid), 'they may manage their team');
select ok(not workplace.can('team.manage', gen_random_uuid()), 'they may not manage another team');
select wp_test.become('member');
select is((select count(*)::int from workplace.member_settings), 5, 'a member sees their company');
select ok(not workplace.can('workspace.export'), 'a member may not do what the list refuses');
select ok(not workplace.leads_group(current_setting('wp_test.group')::uuid), 'a member leads no team');
select is((workplace.ensure_my_settings()).person_id, wp_test.id_of('member'), 'a member can make their own settings');
select throws_ok(
  'insert into workplace.member_settings (org_id, person_id) values (gen_random_uuid(), gen_random_uuid())',
  '42501', null, 'a member writes no row');
select throws_ok('update workplace.member_settings set status = ''away''', '42501', null, 'a member changes no row');
select throws_ok('delete from workplace.member_settings', '42501', null, 'a member deletes no row');
select throws_ok(
  format('select workplace.ensure_member_settings(%L)', wp_test.id_of('admin')),
  '42501', null, 'a member makes no settings for somebody else');
select wp_test.become('guest');
select is(
  (select array_agg(person_id) from workplace.member_settings),
  array[wp_test.id_of('guest')], 'a guest sees only themselves');
select wp_test.become('stranger', 'owner');
select is(workplace.my_role(), null, 'somebody who names a company that is not theirs has no role');
select is((select count(*)::int from workplace.member_settings), 0, 'and sees nothing');

select ok(not workplace.can('office.enter'), 'and may do nothing');

reset role;
insert into core.org_products select org_id, 'hr' from wp_test.people where name = 'owner';
select wp_test.become('owner');
select ok(
  workplace.can('hr.request') and not workplace.can('person.mark_left'),
  'with The Five HR the owner asks for time off, and HR marks who left');
update workplace.member_settings set removed_at = now() where person_id = wp_test.id_of('member');
update core.product_access set revoked_at = now() where person_id = wp_test.id_of('member');
select wp_test.become('member');
select is(workplace.my_role(), null, 'removed from Workplace: no role');
select throws_ok('select workplace.ensure_my_settings()', '42501', 'WP_NO_ACCESS', 'removed: no settings');
update core.product_access set revoked_at = null where person_id = wp_test.id_of('member');
select is((workplace.ensure_my_settings()).removed_at, null, 'added back: the settings are there again');
update core.people set state = 'left' where id = wp_test.id_of('admin');
select wp_test.become('admin');
select is(workplace.my_role(), null, 'left the company: no role');
select throws_ok(
  'select workplace.ensure_member_settings(gen_random_uuid())', 'P0002', 'WP_PERSON_NOT_FOUND', 'nobody: no settings');

select * from finish();
rollback;
