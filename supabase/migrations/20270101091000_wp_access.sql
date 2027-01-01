-- requires-core-contract: 2
-- Who is asking, what they may do, and the one table about a person (#13). People, roles and teams
-- stay in HR's core: our role reads no table there and asks its functions.

create function workplace.my_person() returns uuid
language sql stable security definer set search_path = '' as $$
  select core.my_person((select core.current_org()))
$$;

create function workplace.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select core.my_role((select core.current_org()), 'workplace')
$$;

create function workplace.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select workplace.my_role() is not null
$$;

create function workplace.leads_group(p_group uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    workplace.my_role() = 'team_lead' and core.leads_group((select core.current_org()), p_group), false)
$$;

-- SPEC.md section 4a, the same as lib/wp/access/domain/permissions.ts (a test compares them).
-- Y is allowed, N is not, and any other word is a scope that can_scoped decides.
create function workplace.role_rule(p_action text, p_role text) returns text
language sql immutable security definer set search_path = '' as $$
  select case p_role
    when 'owner' then m.owner_rule
    when 'admin' then m.admin_rule
    when 'team_lead' then m.team_lead_rule
    when 'member' then m.member_rule
    when 'guest' then m.guest_rule
  end
  from (values
    ('products.manage', 'Y', 'N', 'N', 'N', 'N'),
    ('people.manage', 'Y', 'Y', 'N', 'N', 'N'),
    ('team.manage', 'Y', 'Y', 'own_team', 'N', 'N'),
    ('person.mark_left', 'owner_hr_off', 'N', 'N', 'N', 'N'),
    ('guests.invite', 'Y', 'Y', 'own_team', 'own_resource', 'N'),
    ('office.edit', 'Y', 'Y', 'own_team', 'N', 'N'),
    ('office.enter', 'Y', 'Y', 'Y', 'Y', 'invited_room'),
    ('room.lock', 'Y', 'Y', 'Y', 'Y', 'N'),
    ('recording.start', 'Y', 'Y', 'room_host', 'room_host', 'N'),
    ('channel.create_public', 'Y', 'Y', 'Y', 'Y', 'N'),
    ('channel.create_private', 'Y', 'Y', 'Y', 'Y', 'dm_shared_channel'),
    ('channel.manage', 'Y', 'Y', 'own_team_or_creator', 'creator', 'N'),
    ('message.post', 'channel_member', 'channel_member', 'channel_member', 'channel_member', 'channel_member'),
    ('message.edit', 'own', 'own', 'own', 'own', 'own'),
    ('message.delete', 'own', 'Y', 'own_or_team_channel', 'own', 'own'),
    ('message.pin', 'channel_member', 'channel_member', 'channel_member', 'channel_member', 'N'),
    ('project.create', 'Y', 'Y', 'Y', 'Y', 'N'),
    ('project.manage', 'Y', 'Y', 'own_team_or_project_lead', 'project_lead', 'N'),
    ('task.write', 'project_member', 'project_member', 'project_member', 'project_member', 'assigned'),
    ('task.delete', 'Y', 'Y', 'own_team_or_creator_or_lead', 'creator_or_lead', 'N'),
    ('event.create', 'Y', 'Y', 'Y', 'Y', 'N'),
    ('time.read', 'Y', 'Y', 'own_or_team', 'own', 'own'),
    ('timesheet.approve', 'Y', 'Y', 'own_team', 'project_lead', 'N'),
    ('hr.who_is_out', 'hr_on', 'hr_on', 'hr_on', 'hr_on', 'N'),
    ('hr.request', 'hr_on', 'hr_on', 'hr_on', 'hr_on', 'N'),
    ('dina.use', 'Y', 'Y', 'Y', 'Y', 'N'),
    ('agent.connect', 'Y', 'Y', 'own_scope', 'own_scope', 'N'),
    ('agent.approve_delivery', 'task_owner', 'task_owner', 'task_owner', 'task_owner', 'N'),
    ('settings.workplace', 'Y', 'Y', 'lead_tabs', 'own_only', 'own_only'),
    ('workspace.export', 'Y', 'N', 'N', 'N', 'N'),
    ('workplace.delete', 'Y', 'N', 'N', 'N', 'N')
  ) as m (action, owner_rule, admin_rule, team_lead_rule, member_rule, guest_rule)
  where m.action = p_action
$$;

-- A scope that needs a channel, project, room or task is refused here until the story that makes
-- that table replaces this function.
create function workplace.can_scoped(p_scope text, p_resource uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(case p_scope
    when 'owner_hr_off' then
      core.is_owner((select core.current_org())) and not core.has_product((select core.current_org()), 'hr')
    when 'hr_on' then core.has_product((select core.current_org()), 'hr')
    when 'own_team' then workplace.leads_group(p_resource)
  end, false)
$$;

create function workplace.can(p_action text, p_resource uuid default null) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare
  v_role text := workplace.my_role();
  v_rule text;
begin
  if v_role is null then
    return false;
  end if;
  v_rule := workplace.role_rule(p_action, v_role);
  if v_rule is null then
    raise exception 'WP_UNKNOWN_ACTION:%', p_action using errcode = '22023';
  end if;
  return v_rule = 'Y' or (v_rule <> 'N' and workplace.can_scoped(v_rule, p_resource));
end $$;

-- Name, title, photo, language and time zone are in core.people, never here.
create table workplace.member_settings (
  person_id uuid primary key references core.people (id) on delete cascade,
  org_id uuid not null references public.orgs (id) on delete cascade,
  status text not null default 'available' check (status in ('available', 'busy', 'focusing', 'away')),
  status_text text check (char_length(status_text) <= 80),
  joined_at timestamptz not null default now(),
  removed_at timestamptz
);
create index member_settings_org_active_idx on workplace.member_settings (org_id) where removed_at is null;

alter table workplace.member_settings enable row level security;
create policy member_settings_read on workplace.member_settings
  for select to authenticated
  using (
    org_id = (select core.current_org())
    and (select workplace.is_member())
    and ((select workplace.my_role()) <> 'guest' or person_id = (select workplace.my_person()))
  );

-- For the server's own work, such as the event that says somebody got access. Safe to run twice.
create function workplace.ensure_member_settings(p_person uuid) returns workplace.member_settings
language plpgsql security definer set search_path = '' as $$
declare
  v_org uuid := core.person_org(p_person);
  v_row workplace.member_settings;
begin
  if v_org is null then
    raise exception 'WP_PERSON_NOT_FOUND' using errcode = 'P0002';
  end if;
  if not core.has_access(p_person, 'workplace') then
    raise exception 'WP_NO_ACCESS' using errcode = '42501';
  end if;
  insert into workplace.member_settings (org_id, person_id) values (v_org, p_person)
  on conflict (person_id) do update set removed_at = null
  returning * into v_row;
  return v_row;
end $$;

-- For the signed-in person, who can only name themselves.
create function workplace.ensure_my_settings() returns workplace.member_settings
language sql security definer set search_path = '' as $$
  select * from workplace.ensure_member_settings(workplace.my_person())
$$;

-- A new function is open to everybody until this is said.
revoke all on function
  workplace.my_person(), workplace.my_role(), workplace.is_member(), workplace.leads_group(uuid),
  workplace.role_rule(text, text), workplace.can_scoped(text, uuid), workplace.can(text, uuid),
  workplace.ensure_member_settings(uuid), workplace.ensure_my_settings()
from public;

grant usage on schema workplace to authenticated, service_role;
grant select on workplace.member_settings to authenticated;
grant execute on function
  workplace.my_person(), workplace.my_role(), workplace.is_member(), workplace.leads_group(uuid),
  workplace.can(text, uuid), workplace.ensure_my_settings()
to authenticated;
grant execute on function workplace.ensure_member_settings(uuid) to service_role;
