import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import type { Guards, Visitor } from "./application/sign-in";
import { createTries } from "./domain/tries";
import { supabaseAccounts } from "./infra/supabase-accounts";

const COMPANY_COOKIE = "tf_org";
// Its own name: an HR session shared over the parent domain reaches this host too.
const SESSION_COOKIE = "wp-account";

export const guards: Guards = {
  sends: createTries(4),
  sendsFromOnePlace: createTries(30),
  checks: createTries(6),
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
    accounts: supabaseAccounts(client),
    choice: {
      remember: (orgId) => {
        jar.set(COMPANY_COOKIE, orgId, hostOnly());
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
