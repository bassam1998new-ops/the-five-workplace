import { describe, expect, it } from "vitest";
import {
  type TimesheetAction,
  type TimesheetState,
  type TransitionContext,
  type TransitionOutcome,
  transition,
} from "./timesheet-state";

const STATES: readonly TimesheetState[] = ["draft", "submitted", "approved", "rejected"];
const ACTIONS: readonly TimesheetAction[] = ["submit", "withdraw", "approve", "reject"];

type Expected = readonly [normal: TimesheetState | null, ownerOwnWeek: TimesheetState | null];

const EXPECTED: Readonly<Record<TimesheetState, Readonly<Record<TimesheetAction, Expected>>>> = {
  draft: {
    submit: ["submitted", "approved"],
    withdraw: [null, null],
    approve: [null, null],
    reject: [null, null],
  },
  submitted: {
    submit: [null, null],
    withdraw: ["draft", "draft"],
    approve: ["approved", "approved"],
    reject: ["rejected", "rejected"],
  },
  approved: {
    submit: [null, null],
    withdraw: [null, "draft"],
    approve: [null, null],
    reject: [null, null],
  },
  rejected: {
    submit: ["submitted", "approved"],
    withdraw: [null, null],
    approve: [null, null],
    reject: [null, null],
  },
};

interface Case {
  readonly state: TimesheetState;
  readonly action: TimesheetAction;
  readonly ownerOwnWeek: boolean;
  readonly expected: TimesheetState | null;
}

const CASES: readonly Case[] = STATES.flatMap((state) =>
  ACTIONS.flatMap((action) =>
    ([false, true] as const).map((ownerOwnWeek) => ({
      state,
      action,
      ownerOwnWeek,
      expected: EXPECTED[state][action][ownerOwnWeek ? 1 : 0],
    })),
  ),
);

function expectedOutcome(next: TimesheetState | null): TransitionOutcome {
  return next === null ? { ok: false, code: "WP_INVALID_TRANSITION" } : { ok: true, next };
}

describe("transition", () => {
  it.each(CASES)("$state + $action (ownerOwnWeek=$ownerOwnWeek) -> $expected", (item) => {
    const context: TransitionContext = { ownerOwnWeek: item.ownerOwnWeek };
    const result: TransitionOutcome = transition(item.state, item.action, context);

    expect(result).toEqual(expectedOutcome(item.expected));
  });

  it("treats a missing context as an ordinary week", () => {
    expect(transition("draft", "submit")).toEqual({ ok: true, next: "submitted" });
    expect(transition("approved", "withdraw")).toEqual({ ok: false, code: "WP_INVALID_TRANSITION" });
  });
});
