import { signIn } from "../../../../../../lib/wp/access";
import { guards } from "../../../../../../lib/wp/access/server";
import { defineRoute, WpError } from "../../../../../../lib/wp/api";
import { meOf, visitorOf } from "../../visitor";

const REFUSED = {
  wrong: ["WP_CODE_WRONG", 422],
  "too-many": ["WP_TOO_MANY_TRIES", 429],
  refused: ["WP_ACCOUNT_REFUSED", 403],
  failed: ["WP_CODE_NOT_CHECKED", 500],
  "not-loaded": ["WP_ACCOUNT_NOT_LOADED", 500],
} as const;

export const POST = defineRoute({
  operationId: "signIn",
  auth: "none",
  handler: async ({ req, body }) => {
    const account = await signIn(await visitorOf(req), guards, body.email, body.code);
    if (typeof account === "string") {
      const [code, status] = REFUSED[account];
      throw new WpError(code, status);
    }
    return { status: 200, body: meOf(account) };
  },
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
