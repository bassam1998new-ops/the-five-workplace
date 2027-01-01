import { createClient, type SupabaseClient, type SupabaseClientOptions } from "@supabase/supabase-js";
import type { Accounts, CheckAnswer, SendCodeAnswer } from "../ports";
import { report, type Problem } from "./account-problem";

const NO_SUCH_ACCOUNT = ["otp_disabled", "signup_disabled", "user_not_found"];
const WRONG = ["otp_expired", "invalid_credentials"];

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

function checkAnswer(step: string, error: Problem | null): CheckAnswer {
  if (error === null) return "signed-in";
  if (WRONG.includes(error.code ?? "")) return "wrong";
  if (error.status === 429) return "too-many";
  report(step, error);
  return "failed";
}

/** What an email to an address that must have an account may say: nothing that shows whether it has one. */
function hiddenAnswer(step: string, error: Problem | null): SendCodeAnswer {
  if (error === null || NO_SUCH_ACCOUNT.includes(error.code ?? "")) return "sent";
  report(step, error);
  return isAboutTheAddress(error) ? "sent" : "failed";
}

/** An email to send takes longer than none, so without this the time would show who has an account. */
async function atLeast<Answer>(ms: number, answer: Promise<Answer>): Promise<Answer> {
  const [given] = await Promise.all([answer, new Promise((resolve) => setTimeout(resolve, ms))]);
  return given;
}

type SignInSteps = Pick<
  Accounts,
  "sendCode" | "checkCode" | "checkPassword" | "sendResetLink" | "changePassword"
>;

/** The steps that prove who somebody is, or give them a new way to. Every email takes at least `sendMs`. */
export function signInSteps(client: SupabaseClient, sender: SupabaseClient, sendMs: number): SignInSteps {
  return {
    sendCode: async (email, mayStart) => {
      const sent = sender.auth.signInWithOtp({ email, options: { shouldCreateUser: mayStart } });
      const { error } = await atLeast(sendMs, sent);
      if (!mayStart || error === null) return hiddenAnswer("send_code", error);
      if (NO_SUCH_ACCOUNT.includes(error.code ?? "")) return "sent";
      report("send_code", error);
      return error.status === 429 ? "too-many" : "failed";
    },
    checkCode: async (email, code) => {
      const { error } = await client.auth.verifyOtp({ email, token: code, type: "email" });
      return checkAnswer("check_code", error);
    },
    checkPassword: async (email, password) => {
      const { error } = await client.auth.signInWithPassword({ email, password });
      return checkAnswer("check_password", error);
    },
    sendResetLink: async (email, page) => {
      const sent = sender.auth.resetPasswordForEmail(email, { redirectTo: page });
      const { error } = await atLeast(sendMs, sent);
      return hiddenAnswer("send_reset_link", error);
    },
    changePassword: async (token, password) => {
      const opened = await sender.auth.verifyOtp({ token_hash: token, type: "recovery" });
      const answer = checkAnswer("open_reset_link", opened.error);
      if (answer !== "signed-in") return answer === "wrong" ? "old-link" : answer;
      const { error } = await sender.auth.updateUser({ password });
      // Ends the session of the link, and every other one: somebody else may know the old password.
      const ended = await sender.auth.signOut({ scope: "global" });
      if (ended.error !== null) report("end_sessions", ended.error);
      // The same password again is what the person asked for.
      if (error === null || error.code === "same_password") return "changed";
      report("change_password", error);
      return "failed";
    },
  };
}
