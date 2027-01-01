import { askResetLink, TooManyTries } from "../../../../../../lib/wp/access";
import { guards } from "../../../../../../lib/wp/access/server";
import { defineRoute, WpError } from "../../../../../../lib/wp/api";
import { WORKPLACE_ORIGIN } from "../../../../../../lib/wp/shared/site-routes";
import { visitorOf } from "../../visitor";
import { tooManyTries } from "../too-many";

// Never from the request: a made-up host would send the person's token to somebody else.
const RESET_PAGE = `${WORKPLACE_ORIGIN}/wp/reset`;

export const POST = defineRoute({
  operationId: "askResetLink",
  auth: "none",
  handler: async ({ req, body }) => {
    const answer = await askResetLink(await visitorOf(req), guards, body.email, RESET_PAGE);
    if (answer instanceof TooManyTries) throw tooManyTries(answer);
    if (answer === "bad-email") throw new WpError("WP_EMAIL_INVALID", 422);
    if (answer === "failed") throw new WpError("WP_LINK_NOT_SENT", 500);
    return { status: 204 };
  },
});
