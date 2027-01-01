import { finishAccount } from "../../../../../../../lib/wp/access";
import { guards } from "../../../../../../../lib/wp/access/server";
import { defineRoute } from "../../../../../../../lib/wp/api";
import { visitorOf } from "../../../visitor";
import { refused, signUpOf } from "../sign-up";

const NEXT = { office: "office", "no-office": "companies", "signed-out": "sign-in" } as const;

export const POST = defineRoute({
  operationId: "finishAccount",
  auth: "none",
  handler: async ({ req, body }) => {
    const visitor = await visitorOf(req);
    const answer = await finishAccount(visitor, guards, await signUpOf(), body);
    if (answer === "office" || answer === "no-office" || answer === "signed-out")
      return { status: 201, body: { next: NEXT[answer] } };
    throw refused(answer);
  },
});
