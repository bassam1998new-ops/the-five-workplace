// Writes the TypeScript types and Zod validators of openapi/workplace.v1.yaml.
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "@hey-api/openapi-ts";
import openapiTS, { astToString, COMMENT_HEADER } from "openapi-typescript";

const root = join(import.meta.dirname, "..", "..");
const spec = join(root, "openapi", "workplace.v1.yaml");
const output = join(root, "lib", "wp", "api", "generated");

// The Zod run empties the folder first, so the types are written after it.
// Only the schemas come from @hey-api: its fetch runtime does not compile under exactOptionalPropertyTypes.
await createClient({
  input: spec,
  output: { path: output, entryFile: false },
  plugins: [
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
const types = astToString(await openapiTS(pathToFileURL(spec)));
await writeFile(join(output, "types.gen.ts"), COMMENT_HEADER + types);
