import { turnOnWorkplace } from "../../../../../../../lib/wp/access";
import { defineRoute, WpError } from "../../../../../../../lib/wp/api";
import { visitorOf } from "../../../visitor";

const REFUSED = {
  "signed-out": ["WP_SIGNED_OUT", 401],
  "not-owner": ["WP_NOT_OWNER", 403],
  failed: ["WP_WORKPLACE_NOT_TURNED_ON", 500],
} as const;

export const PUT = defineRoute({
  operationId: "turnOnWorkplace",
  auth: "none",
  handler: async ({ req, params }) => {
    const answer = await turnOnWorkplace(await visitorOf(req), params.companyId);
    if (answer !== "on") {
      const [code, status] = REFUSED[answer];
      throw new WpError(code, status);
    }
    return { status: 204 };
  },
});
