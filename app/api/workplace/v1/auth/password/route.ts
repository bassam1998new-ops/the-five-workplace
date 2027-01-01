import { signInWithPassword } from "../../../../../../lib/wp/access";
import { guards } from "../../../../../../lib/wp/access/server";
import { defineRoute } from "../../../../../../lib/wp/api";
import { visitorOf } from "../../visitor";
import { signedIn } from "../signed-in";

export const POST = defineRoute({
  operationId: "signInWithPassword",
  auth: "none",
  handler: async ({ req, body }) =>
    signedIn(
      await signInWithPassword(await visitorOf(req), guards, body.email, body.password),
      "WP_PASSWORD_WRONG",
    ),
});
