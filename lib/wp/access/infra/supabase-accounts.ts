import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Accounts } from "../ports";
import { report, type Problem } from "./account-problem";
import { signInSteps } from "./supabase-sign-in";

const ROLES = ["owner", "admin", "team_lead", "member"] as const;
const COMPANY = z
  .object({
    orgId: z.uuid(),
    name: z.string(),
    role: z.enum(ROLES).nullable(),
    isOwner: z.boolean(),
    ownerName: z.string().nullable(),
    productState: z.string().nullable(),
    otherProducts: z.array(z.string()),
  })
  .transform(({ productState, ...company }) => ({
    ...company,
    workplaceOn: productState !== null && productState !== "off",
  }));
const ACCOUNT = z.object({
  version: z.literal(1),
  name: z.string().nullable(),
  email: z.string(),
  companies: z.array(COMPANY),
});
const OPENED = z.object({ orgId: z.uuid() });

/** What a core function answers is unknown until its schema has read it. */
interface CoreAnswer {
  readonly data: unknown;
  readonly error: { readonly code: string; readonly message: string } | null;
}

function isEndedSession({ status = 0 }: Problem): boolean {
  return status >= 400 && status < 500 && status !== 429;
}

/** The Five accounts through the shared sign-in and the `core` functions that act as the signed-in person. */
export function supabaseAccounts(client: SupabaseClient, sender: SupabaseClient, sendMs: number): Accounts {
  const core = client.schema("core");
  return {
    ...signInSteps(client, sender, sendMs),
    current: async () => {
      const { error } = await client.auth.getUser();
      if (error !== null) {
        if (isEndedSession(error)) return null;
        report("read_session", error);
        return "unavailable";
      }
      const answer: CoreAnswer = await core.rpc("my_account", { p_product: "workplace" });
      if (answer.error?.code === "42501") return null;
      const account = ACCOUNT.safeParse(answer.data);
      if (answer.error === null && account.success) return account.data;
      report("read_account", answer.error ?? { code: "unknown_shape" });
      return "unavailable";
    },
    openOffice: async ({ name, accountType }) => {
      const answer: CoreAnswer = await core.rpc("workplace_create_company", {
        p_name: name,
        p_account_type: accountType,
      });
      if (answer.error === null) return { result: "opened", orgId: OPENED.parse(answer.data).orgId };
      if (answer.error.message === "CORE_TOO_MANY_COMPANIES") return { result: "too-many" };
      report("open_office", answer.error);
      return { result: "failed" };
    },
    turnOnWorkplace: async (orgId) => {
      const answer: CoreAnswer = await core.rpc("workplace_open", { p_org: orgId });
      if (answer.error === null) return "on";
      if (answer.error.code === "42501") return "not-owner";
      report("turn_on_workplace", answer.error);
      return "failed";
    },
    signOut: async () => {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error !== null) report("sign_out", error);
    },
  };
}
