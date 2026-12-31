import { askCode } from "../../../../../../lib/wp/access";
import { guards } from "../../../../../../lib/wp/access/server";
import { defineRoute, WpError } from "../../../../../../lib/wp/api";
import { visitorOf } from "../../visitor";

export const POST = defineRoute({
  operationId: "askSignInCode",
  auth: "none",
  handler: async ({ req, body }) => {
    const answer = await askCode(await visitorOf(req), guards, body.email, body.newAccount);
    if (answer === "bad-email") throw new WpError("WP_EMAIL_INVALID", 422);
    if (answer === "too-many") throw new WpError("WP_TOO_MANY_TRIES", 429);
    if (answer === "failed") throw new WpError("WP_CODE_NOT_SENT", 500);
    return { status: 204 };
  },
});
