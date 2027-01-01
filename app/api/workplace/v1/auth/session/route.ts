import { signIn } from "../../../../../../lib/wp/access";
import { guards } from "../../../../../../lib/wp/access/server";
import { defineRoute } from "../../../../../../lib/wp/api";
import { visitorOf } from "../../visitor";
import { signedIn } from "../signed-in";

export const POST = defineRoute({
  operationId: "signIn",
  auth: "none",
  handler: async ({ req, body }) =>
    signedIn(await signIn(await visitorOf(req), guards, body.email, body.code), "WP_CODE_WRONG"),
});

export const DELETE = defineRoute({
  operationId: "signOut",
  auth: "none",
  handler: async ({ req }) => {
    const { accounts, choice } = await visitorOf(req);
    await accounts.signOut();
    choice.forget();
    return { status: 204 };
  },
});
