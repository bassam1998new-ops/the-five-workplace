import createFetchClient, { type Client, type ClientOptions } from "openapi-fetch";
import type { PathsOf } from "./operation-types";
import type { Operations } from "./generated/operations.gen";

type Paths = PathsOf<Operations>;

export type WorkplaceClient = Client<Paths>;

/** The typed client of openapi/workplace.v1.yaml: paths, bodies and answers come from the file. */
export function createWorkplaceClient(options: ClientOptions & { baseUrl: string }): WorkplaceClient {
  return createFetchClient<Paths>(options);
}
