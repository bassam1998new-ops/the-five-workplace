import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (error, _request, { routePath }) => {
  // Next.js also builds this file for the edge, which has no stderr to write to.
  if (process.env["NEXT_RUNTIME"] !== "nodejs") return;
  const { reportPageFailure } = await import("./lib/wp/api/report");
  reportPageFailure(routePath, error);
};
