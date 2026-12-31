import { defineRoute, WpError } from "../../../../../lib/wp/api";
import { meOf, visitorOf } from "../visitor";

export const GET = defineRoute({
  operationId: "getMe",
  auth: "none",
  handler: async ({ req }) => {
    const account = await (await visitorOf(req)).accounts.current();
    if (account === null) throw new WpError("WP_SIGNED_OUT", 401);
    if (account === "unavailable") throw new WpError("WP_ACCOUNT_NOT_LOADED", 500);
    return { status: 200, body: meOf(account) };
  },
});
