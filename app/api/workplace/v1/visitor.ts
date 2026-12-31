import type { NextRequest } from "next/server";
import { officesOf } from "../../../../lib/wp/access";
import { visitorOfRequest } from "../../../../lib/wp/access/server";
import { WpError, type ResponseOf } from "../../../../lib/wp/api";

type Visitor = NonNullable<Awaited<ReturnType<typeof visitorOfRequest>>>;
type Account = NonNullable<Awaited<ReturnType<Visitor["accounts"]["current"]>>>;

export async function visitorOf(req: NextRequest): Promise<Visitor> {
  // A browser names the site a request comes from. Another site must not sign a person in or out.
  const site = req.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin" && site !== "none") {
    throw new WpError("WP_OTHER_SITE", 403);
  }
  const visitor = await visitorOfRequest();
  if (visitor === null) throw new WpError("WP_SIGN_IN_NOT_CONNECTED", 409);
  return visitor;
}

export function meOf(account: Account): ResponseOf<"getMe"> {
  return {
    email: account.email,
    workspaces: officesOf(account).map(({ orgId, name, role }) => ({ id: orgId, name, role })),
  };
}
