import { createClient, type SupabaseClient, type SupabaseClientOptions } from "@supabase/supabase-js";
import { z } from "zod";
import type { Accounts } from "../ports";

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

/** Sends codes without touching the browser: a session client leaves cookies that show who has an account. */
export function codeSender(
  url: string,
  key: string,
  global: SupabaseClientOptions<"public">["global"] = {},
): ReturnType<typeof createClient> {
  return createClient(url, key, {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global,
  });
}

/** An answer about this address, and not a service that is away for everybody. */
function isAboutTheAddress({ status = 0 }: Problem): boolean {
  return status >= 400 && status <= 500;
}

function isEndedSession({ status = 0 }: Problem): boolean {
  return status >= 400 && status < 500 && status !== 429;
}

/** The Five accounts through the shared sign-in and the `core` functions that act as the signed-in person. */
export function supabaseAccounts(client: SupabaseClient, sender: SupabaseClient): Accounts {
  const core = client.schema("core");
  return {
    sendCode: async (email, mayStart) => {
      const { error } = await sender.auth.signInWithOtp({ email, options: { shouldCreateUser: mayStart } });
      // The page must not tell a stranger which emails have an account.
      if (error === null || NO_SUCH_ACCOUNT.includes(error.code ?? "")) return "sent";
      report("send_code", error);
      if (!mayStart && isAboutTheAddress(error)) return "sent";
      return error.status === 429 ? "too-many" : "failed";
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
