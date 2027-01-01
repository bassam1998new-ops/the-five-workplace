import type { NextRequest } from "next/server";
import { officesOf } from "../../../../lib/wp/access";
import { visitorOfRequest } from "../../../../lib/wp/access/server";
import { WpError, type ResponseOf } from "../../../../lib/wp/api";

type Visitor = NonNullable<Awaited<ReturnType<typeof visitorOfRequest>>>;
type Account = Parameters<typeof officesOf>[0];

/** A browser names the site a request comes from; an older one only the address of the page. */
function fromOtherSite({ headers }: NextRequest): boolean {
  const site = headers.get("sec-fetch-site");
  if (site !== null) return site !== "same-origin" && site !== "none";
  const page = headers.get("origin");
  return page !== null && (!URL.canParse(page) || new URL(page).host !== headers.get("host"));
}

export async function visitorOf(req: NextRequest): Promise<Visitor> {
  // Another site must not sign a person in or out.
  if (fromOtherSite(req)) throw new WpError("WP_OTHER_SITE", 403);
  const visitor = await visitorOfRequest();
  if (visitor === null) throw new WpError("WP_SIGN_IN_NOT_CONNECTED", 409);
  return visitor;
}

export function meOf(account: Account): ResponseOf<"getMe"> {
  return {
    name: account.name,
    email: account.email,
    companies: account.companies.map(({ orgId, otherProducts, ...company }) => ({
      id: orgId,
      otherProducts: [...otherProducts],
      ...company,
    })),
    workspaces: officesOf(account).map(({ orgId, name, role }) => ({ id: orgId, name, role })),
  };
}
