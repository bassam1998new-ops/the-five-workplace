import { describe, expect, it } from "vitest";
import {
  type ApprovalFacts,
  type ApproverActor,
  canApproveTimesheet,
  type TimesheetSubject,
  type WorkplaceRole,
} from "./approver";

function actor(role: WorkplaceRole, overrides: Partial<ApproverActor> = {}): ApproverActor {
  return { personId: "actor", role, ledGroupIds: [], ledProjectIds: [], ...overrides };
}

function subject(personId: string, groupIds: readonly string[] = []): TimesheetSubject {
  return { personId, groupIds };
}

function facts(
  approver: ApproverActor,
  target: TimesheetSubject,
  entryProjectIds: readonly (string | null)[] = [],
): ApprovalFacts {
  return { actor: approver, subject: target, entryProjectIds };
}

const ROLES: readonly WorkplaceRole[] = ["owner", "admin", "team_lead", "member", "guest"];

describe("canApproveTimesheet", () => {
  it.each(ROLES)("never lets a %s approve their own timesheet", (role) => {
    const self = actor(role, {
      personId: "same",
      ledGroupIds: ["g1"],
      ledProjectIds: ["p1"],
    });

    expect(canApproveTimesheet(facts(self, subject("same", ["g1"]), ["p1"]))).toBe(false);
  });

  it.each(["owner", "admin"] as const)("lets a %s approve anyone else", (role) => {
    expect(canApproveTimesheet(facts(actor(role), subject("someone"), []))).toBe(true);
  });

  it("never lets a guest approve, even as a group or project lead", () => {
    const guest = actor("guest", { ledGroupIds: ["g1"], ledProjectIds: ["p1"] });

    expect(canApproveTimesheet(facts(guest, subject("someone", ["g1"]), ["p1"]))).toBe(false);
  });

  it("lets a Team lead approve someone in a group they lead", () => {
    const lead = actor("team_lead", { ledGroupIds: ["launch"] });

    expect(canApproveTimesheet(facts(lead, subject("daniel", ["launch", "eng"]), []))).toBe(true);
    expect(canApproveTimesheet(facts(lead, subject("admin", ["launch"]), []))).toBe(true);
    expect(canApproveTimesheet(facts(lead, subject("tom", ["eng"]), []))).toBe(false);
    expect(canApproveTimesheet(facts(lead, subject("nobody", []), []))).toBe(false);
  });

  it("does not give a Member the Team lead path through a group", () => {
    const member = actor("member", { ledGroupIds: ["launch"] });

    expect(canApproveTimesheet(facts(member, subject("daniel", ["launch"]), ["p1"]))).toBe(false);
  });

  it("lets a project lead approve only when every entry is on a project they lead", () => {
    const lead = actor("member", { ledProjectIds: ["website"] });

    expect(canApproveTimesheet(facts(lead, subject("daniel"), ["website"]))).toBe(true);
    expect(canApproveTimesheet(facts(lead, subject("daniel"), ["website", "website"]))).toBe(true);
    expect(canApproveTimesheet(facts(lead, subject("daniel"), ["website", "acme"]))).toBe(false);
    expect(canApproveTimesheet(facts(lead, subject("daniel"), ["website", null]))).toBe(false);
    expect(canApproveTimesheet(facts(lead, subject("daniel"), ["acme"]))).toBe(false);
    expect(canApproveTimesheet(facts(lead, subject("daniel"), []))).toBe(false);
  });

  it("lets a Team lead outside the person's groups approve as project lead", () => {
    const lead = actor("team_lead", { ledGroupIds: ["other"], ledProjectIds: ["website"] });

    expect(canApproveTimesheet(facts(lead, subject("daniel", ["launch"]), ["website"]))).toBe(true);
  });

  it("needs at least one led project, not an empty list", () => {
    const member = actor("member");

    expect(canApproveTimesheet(facts(member, subject("daniel"), ["website"]))).toBe(false);
  });
});
