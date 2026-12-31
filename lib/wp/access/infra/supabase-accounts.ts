import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Accounts } from "../ports";

const ROLES = ["owner", "admin", "team_lead", "member"] as const;
const ACCOUNT = z.object({
  version: z.literal(1),
  email: z.string(),
  companies: z.array(z.object({ orgId: z.uuid(), name: z.string(), role: z.enum(ROLES).nullable() })),
});
const OPENED = z.object({ orgId: z.uuid() });

const NO_SUCH_ACCOUNT = ["otp_disabled", "signup_disabled", "user_not_found"];
const WRONG_CODE = ["otp_expired", "invalid_credentials"];

/** What a core function answers is unknown until its schema has read it. */
interface CoreAnswer {
  readonly data: unknown;
  readonly error: { readonly code: string; readonly message: string } | null;
}

interface Problem {
  readonly code?: string | undefined;
  readonly status?: number | undefined;
}

/** Codes only: a message can hold the person's email. */
function report(step: string, { code, status }: Problem): void {
  const line = { level: "error", event: "account_step_failed", step, code, status };
  process.stderr.write(`${JSON.stringify(line)}\n`);
}

/** The Five accounts through the shared sign-in and the `core` functions that act as the signed-in person. */
export function supabaseAccounts(client: SupabaseClient): Accounts {
  const core = client.schema("core");
  return {
    sendCode: async (email, mayStart) => {
      const { error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: mayStart } });
      // The page must not tell a stranger which emails have an account.
      if (error === null || NO_SUCH_ACCOUNT.includes(error.code ?? "")) return "sent";
      if (error.status === 429) return "too-many";
      report("send_code", error);
      return "failed";
    },
    checkCode: async (email, code) => {
      const { error } = await client.auth.verifyOtp({ email, token: code, type: "email" });
      if (error === null) return "signed-in";
      if (WRONG_CODE.includes(error.code ?? "")) return "wrong";
      if (error.status === 429) return "too-many";
      report("check_code", error);
      return "failed";
    },
    current: async () => {
      const { data: signedIn } = await client.auth.getUser();
      if (signedIn.user === null) return null;
      const answer: CoreAnswer = await core.rpc("my_account", { p_product: "workplace" });
      if (answer.error === null) return ACCOUNT.parse(answer.data);
      if (answer.error.code === "42501") return null;
      throw new Error(`core.my_account failed with ${answer.error.code}`);
    },
    openOffice: async (companyName) => {
      const answer: CoreAnswer = await core.rpc("workplace_create_company", { p_name: companyName });
      if (answer.error === null) return { result: "opened", orgId: OPENED.parse(answer.data).orgId };
      if (answer.error.message === "CORE_TOO_MANY_COMPANIES") return { result: "too-many" };
      report("open_office", answer.error);
      return { result: "failed" };
    },
    signOut: async () => {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error !== null) report("sign_out", error);
    },
  };
}
