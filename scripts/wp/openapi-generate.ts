// Writes the TypeScript types, the Zod validators and the list of operations of openapi/workplace.v1.yaml,
// and the live events of every app from openapi/workplace-events.v1.json.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createClient } from "@hey-api/openapi-ts";
import { operationsModule } from "./lib/openapi-operations.ts";
import { parseSpec, SPEC_FILE } from "./lib/openapi.ts";
import { generateLiveEvents } from "./live-events/generate.ts";

const root = join(import.meta.dirname, "..", "..");
const spec = join(root, SPEC_FILE);
const output = join(root, "lib", "wp", "api", "generated");

// The run empties the folder first, so the operations and the live events are written after it.
// Only types and schemas come from @hey-api: its fetch runtime does not compile under exactOptionalPropertyTypes.
await createClient({
  input: spec,
  output: { path: output, entryFile: false },
  plugins: [
    "@hey-api/typescript",
    {
      name: "zod",
      // The default object validator strips unknown keys, which would accept a body the contract refuses.
      $resolvers: {
        object: (ctx) => {
          const extra = ctx.schema.additionalProperties;
          if (extra === undefined || (extra !== false && extra.type !== "never")) return undefined;
          return ctx.nodes.base(ctx).attr("strict").call();
        },
      },
    },
  ],
});
const types = await readFile(join(output, "types.gen.ts"), "utf8");
const operations = operationsModule(parseSpec(await readFile(spec, "utf8")), types);
await writeFile(join(output, "operations.gen.ts"), operations);
await generateLiveEvents(root);
