import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  if (process.env["NEXT_RUNTIME"] !== "nodejs") return;
  const { observability } = await import("./lib/wp/observability/infra/runtime");
  await observability.requestError(error, context.routePath);
};
