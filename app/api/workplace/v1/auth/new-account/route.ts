import { startAccount } from "../../../../../../lib/wp/access";
import { guards } from "../../../../../../lib/wp/access/server";
import { defineRoute } from "../../../../../../lib/wp/api";
import { visitorOf } from "../../visitor";
import { refused, signUpOf } from "./sign-up";

export const POST = defineRoute({
  operationId: "startAccount",
  auth: "none",
  handler: async ({ req, body }) => {
    const answer = await startAccount(await visitorOf(req), guards, await signUpOf(), body);
    if (answer !== "sent") throw refused(answer);
    return { status: 204 };
  },
});
