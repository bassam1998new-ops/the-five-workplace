export type TimesheetState = "draft" | "submitted" | "approved" | "rejected";

export type TimesheetAction = "submit" | "withdraw" | "approve" | "reject";

export interface TransitionContext {
  /** True when the timesheet is the company Owner's own week, which closes without approval. */
  readonly ownerOwnWeek?: boolean;
}

export type TransitionOutcome =
  | { readonly ok: true; readonly next: TimesheetState }
  | { readonly ok: false; readonly code: "WP_INVALID_TRANSITION" };

const INVALID: TransitionOutcome = { ok: false, code: "WP_INVALID_TRANSITION" };

function accepted(next: TimesheetState): TransitionOutcome {
  return { ok: true, next };
}

function submit(state: TimesheetState, ownerOwnWeek: boolean): TransitionOutcome {
  if (state !== "draft" && state !== "rejected") return INVALID;
  return accepted(ownerOwnWeek ? "approved" : "submitted");
}

function withdraw(state: TimesheetState, ownerOwnWeek: boolean): TransitionOutcome {
  if (state === "submitted") return accepted("draft");
  if (state === "approved" && ownerOwnWeek) return accepted("draft");
  return INVALID;
}

/**
 * The timesheet moves: draft or rejected to submitted (approved when the company Owner closes
 * their own week), submitted to approved or rejected, submitted back to draft, and an Owner's
 * own closed week back to draft. Every other move is refused with WP_INVALID_TRANSITION.
 */
export function transition(
  state: TimesheetState,
  action: TimesheetAction,
  context: TransitionContext = {},
): TransitionOutcome {
  const ownerOwnWeek = context.ownerOwnWeek === true;
  switch (action) {
    case "submit":
      return submit(state, ownerOwnWeek);
    case "withdraw":
      return withdraw(state, ownerOwnWeek);
    case "approve":
      return state === "submitted" ? accepted("approved") : INVALID;
    case "reject":
      return state === "submitted" ? accepted("rejected") : INVALID;
  }
}
