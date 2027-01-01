import { setNewPassword, TooManyTries } from "../../../../../../lib/wp/access";
import { guards } from "../../../../../../lib/wp/access/server";
import { defineRoute, WpError } from "../../../../../../lib/wp/api";
import { visitorOf } from "../../visitor";
import { tooManyTries } from "../too-many";

export const POST = defineRoute({
  operationId: "setNewPassword",
  auth: "none",
  handler: async ({ req, body }) => {
    const answer = await setNewPassword(await visitorOf(req), guards, body.token, body.password);
    if (answer instanceof TooManyTries) throw tooManyTries(answer);
    if (answer === "weak") throw new WpError("WP_PASSWORD_WEAK", 422);
    if (answer === "old-link") throw new WpError("WP_LINK_OLD", 410);
    if (answer === "failed") throw new WpError("WP_PASSWORD_NOT_CHANGED", 500);
    return { status: 204 };
  },
});
