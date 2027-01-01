import { openOffice } from "../../../../../lib/wp/access";
import { defineRoute, WpError } from "../../../../../lib/wp/api";
import { visitorOf } from "../visitor";

const REFUSED = {
  "signed-out": ["WP_SIGNED_OUT", 401],
  "bad-name": ["WP_OFFICE_NAME_INVALID", 422],
  "too-many": ["WP_TOO_MANY_OFFICES", 429],
  failed: ["WP_OFFICE_NOT_OPENED", 500],
} as const;

export const POST = defineRoute({
  operationId: "createWorkspace",
  auth: "none",
  handler: async ({ req, body }) => {
    const office = await openOffice(await visitorOf(req), { accountType: "company", ...body });
    if (office.result !== "opened") {
      const [code, status] = REFUSED[office.result];
      throw new WpError(code, status);
    }
    return { status: 201, body: { id: office.orgId } };
  },
});
