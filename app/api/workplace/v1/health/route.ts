import { defineRoute, serverVersion } from "../../../../../lib/wp/api";

export const GET = defineRoute({
  operationId: "getHealth",
  auth: "none",
  handler: () =>
    Promise.resolve({
      status: 200,
      body: { status: "ok", version: serverVersion(), time: new Date().toISOString() },
    } as const),
});
