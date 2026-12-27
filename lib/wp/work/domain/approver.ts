export type WorkplaceRole = "owner" | "admin" | "team_lead" | "member" | "guest";

export interface ApproverActor {
  readonly personId: string;
  readonly role: WorkplaceRole;
  /** Groups the actor leads (`core.group_members.is_lead`). */
  readonly ledGroupIds: readonly string[];
  /** Projects the actor leads, as project lead or as a project member with the lead role. */
  readonly ledProjectIds: readonly string[];
}

export interface TimesheetSubject {
  readonly personId: string;
  readonly groupIds: readonly string[];
}

export interface ApprovalFacts {
  readonly actor: ApproverActor;
  readonly subject: TimesheetSubject;
  /** The project of each entry on the timesheet; null when an entry has no project. */
  readonly entryProjectIds: readonly (string | null)[];
}

function leadsAnyGroup(actor: ApproverActor, groupIds: readonly string[]): boolean {
  const led = new Set(actor.ledGroupIds);
  return groupIds.some((groupId) => led.has(groupId));
}

function leadsEveryEntryProject(actor: ApproverActor, projectIds: readonly (string | null)[]): boolean {
  if (projectIds.length === 0) return false;
  const led = new Set(actor.ledProjectIds);
  return projectIds.every((projectId) => projectId !== null && led.has(projectId));
}

/**
 * Whether the actor may approve this timesheet. Nobody approves their own, guests never approve,
 * Owner and Admin approve anyone else, a Team lead approves people in a group they lead, and a
 * project lead approves only timesheets whose every entry is on a project they lead.
 */
export function canApproveTimesheet(facts: ApprovalFacts): boolean {
  const { actor, subject, entryProjectIds } = facts;
  if (actor.personId === subject.personId) return false;
  if (actor.role === "guest") return false;
  if (actor.role === "owner" || actor.role === "admin") return true;
  if (actor.role === "team_lead" && leadsAnyGroup(actor, subject.groupIds)) return true;
  return leadsEveryEntryProject(actor, entryProjectIds);
}
