import createFetchClient, { type Client, type ClientOptions } from "openapi-fetch";
import type { paths } from "./generated/types.gen";

export type WorkplaceClient = Client<paths>;

/** The typed client of openapi/workplace.v1.yaml: paths, bodies and answers come from the file. */
export function createWorkplaceClient(options: ClientOptions & { baseUrl: string }): WorkplaceClient {
  return createFetchClient<paths>(options);
}
