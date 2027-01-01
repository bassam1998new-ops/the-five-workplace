/** SPEC.md section 4a. The database holds the same list in `workplace.role_rule`; a test compares them. */
export const ROLES = ["owner", "admin", "team_lead", "member", "guest"] as const;
export type WorkplaceRole = (typeof ROLES)[number];

/** One rule per role, in the order of `ROLES`: Y, N, or the scope that the database decides. */
export const PERMISSIONS = {
  "products.manage": ["Y", "N", "N", "N", "N"],
  "people.manage": ["Y", "Y", "N", "N", "N"],
  "team.manage": ["Y", "Y", "own_team", "N", "N"],
  "person.mark_left": ["owner_hr_off", "N", "N", "N", "N"],
  "guests.invite": ["Y", "Y", "own_team", "own_resource", "N"],
  "office.edit": ["Y", "Y", "own_team", "N", "N"],
  "office.enter": ["Y", "Y", "Y", "Y", "invited_room"],
  "room.lock": ["Y", "Y", "Y", "Y", "N"],
  "recording.start": ["Y", "Y", "room_host", "room_host", "N"],
  "channel.create_public": ["Y", "Y", "Y", "Y", "N"],
  "channel.create_private": ["Y", "Y", "Y", "Y", "dm_shared_channel"],
  "channel.manage": ["Y", "Y", "own_team_or_creator", "creator", "N"],
  "message.post": ["channel_member", "channel_member", "channel_member", "channel_member", "channel_member"],
  "message.edit": ["own", "own", "own", "own", "own"],
  "message.delete": ["own", "Y", "own_or_team_channel", "own", "own"],
  "message.pin": ["channel_member", "channel_member", "channel_member", "channel_member", "N"],
  "project.create": ["Y", "Y", "Y", "Y", "N"],
  "project.manage": ["Y", "Y", "own_team_or_project_lead", "project_lead", "N"],
  "task.write": ["project_member", "project_member", "project_member", "project_member", "assigned"],
  "task.delete": ["Y", "Y", "own_team_or_creator_or_lead", "creator_or_lead", "N"],
  "event.create": ["Y", "Y", "Y", "Y", "N"],
  "time.read": ["Y", "Y", "own_or_team", "own", "own"],
  "timesheet.approve": ["Y", "Y", "own_team", "project_lead", "N"],
  "hr.who_is_out": ["hr_on", "hr_on", "hr_on", "hr_on", "N"],
  "hr.request": ["hr_on", "hr_on", "hr_on", "hr_on", "N"],
  "dina.use": ["Y", "Y", "Y", "Y", "N"],
  "agent.connect": ["Y", "Y", "own_scope", "own_scope", "N"],
  "agent.approve_delivery": ["task_owner", "task_owner", "task_owner", "task_owner", "N"],
  "settings.workplace": ["Y", "Y", "lead_tabs", "own_only", "own_only"],
  "workspace.export": ["Y", "N", "N", "N", "N"],
  "workplace.delete": ["Y", "N", "N", "N", "N"],
} as const;
export type WorkplaceAction = keyof typeof PERMISSIONS;
