// Fails when a route handler and openapi/workplace.v1.yaml do not describe the same API.
import { join } from "node:path";
import { say, shout } from "../quality/lib/output.ts";
import { checkRoutes } from "./lib/openapi-routes.ts";

const problems = await checkRoutes(join(import.meta.dirname, "..", ".."));
for (const problem of problems) shout(problem);
if (problems.length === 0) say("Every route handler is in the OpenAPI file and every operation has one.");
else process.exitCode = 1;
