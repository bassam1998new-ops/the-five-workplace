import { chooseOffice } from "../../../../../../lib/wp/access";
import { defineRoute, WpError } from "../../../../../../lib/wp/api";
import { visitorOf } from "../../visitor";

export const PUT = defineRoute({
  operationId: "chooseWorkspace",
  auth: "none",
  handler: async ({ req, body }) => {
    const answer = await chooseOffice(await visitorOf(req), body.id);
    if (answer === "signed-out") throw new WpError("WP_SIGNED_OUT", 401);
    if (answer === "no-access") throw new WpError("WP_NO_ACCESS", 403);
    if (answer === "not-loaded") throw new WpError("WP_ACCOUNT_NOT_LOADED", 500);
    return { status: 204 };
  },
});
