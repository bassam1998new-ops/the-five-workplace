import { createServerClient, DEFAULT_COOKIE_OPTIONS } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import type { Guards, Visitor } from "./application/sign-in";
import type { SignUp } from "./application/sign-up";
import { createLimit } from "./domain/tries";
import { fiveNewAccounts } from "./infra/five-new-accounts";
import { supabaseAccounts } from "./infra/supabase-accounts";
import { codeSender } from "./infra/supabase-sign-in";

const COMPANY_COOKIE = "tf_org";
// Its own name: an HR session shared over the parent domain reaches this host too.
const SESSION_COOKIE = "wp-account";
const SIGN_UP_COOKIE = "wp-sign-up";
// A little longer than the code in the email works.
const SIGN_UP_SECONDS = 900;
// As long as the library keeps the session cookie, so the choice lasts as long as the sign-in.
const CHOICE_SECONDS = DEFAULT_COOKIE_OPTIONS.maxAge;

// Longer than the accounts service needs to hand an email over.
const SEND_MS = 2_000;

export const guards: Guards = {
  sends: createLimit({ place: 30, pair: 4, email: 12 }),
  checks: createLimit({ place: 60, pair: 6, email: 30 }),
};

/** Without a `domain` the browser keeps a cookie to this host, so no other The Five app gets it. */
function hostOnly() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  } as const;
}

/** The person behind this request, or null while Workplace has no address for The Five accounts. */
export async function visitorOfRequest(): Promise<Visitor | null> {
  const url = process.env["WP_SUPABASE_URL"];
  const key = process.env["WP_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  const jar = await cookies();
  const client = createServerClient(url, key, {
    cookieOptions: { ...hostOnly(), name: SESSION_COOKIE },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (changed) => {
        for (const { name, value, options } of changed) {
          jar.set(name, value, { maxAge: options.maxAge, ...hostOnly() });
        }
      },
    },
  });
  return {
    accounts: supabaseAccounts(client, codeSender(url, key), SEND_MS),
    choice: {
      remember: (orgId) => {
        jar.set(COMPANY_COOKIE, orgId, { ...hostOnly(), maxAge: CHOICE_SECONDS });
      },
      forget: () => {
        jar.delete(COMPANY_COOKIE);
      },
    },
    // The proxy in front adds the caller's address last; anything before it is what the caller claims.
    from: (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown",
    now: Date.now(),
  };
}

/** What signing up needs, or null while Workplace has no address or key for opening accounts. */
export async function signUpOfRequest(): Promise<SignUp | null> {
  const address = process.env["WP_ACCOUNTS_URL"];
  const key = process.env["WP_ACCOUNTS_KEY"]?.trim();
  if (!address || !key) return null;
  const jar = await cookies();
  return {
    newAccounts: fiveNewAccounts(address, key),
    memory: {
      read: () => {
        const [id = "", ticket = ""] = (jar.get(SIGN_UP_COOKIE)?.value ?? "").split(".");
        return id === "" || ticket === "" ? undefined : { id, ticket };
      },
      keep: ({ id, ticket }) => {
        jar.set(SIGN_UP_COOKIE, `${id}.${ticket}`, { ...hostOnly(), maxAge: SIGN_UP_SECONDS });
      },
      forget: () => {
        jar.delete(SIGN_UP_COOKIE);
      },
    },
  };
}
