import createFetchClient from "openapi-fetch";
import { describe, expect, expectTypeOf, it } from "vitest";
import type { BodyOf, PathsOf } from "../../../../lib/wp/api/operation-types";
import { operationsModule } from "../../../../scripts/wp/lib/openapi-operations";

interface Operations {
  listThings: {
    method: "get";
    path: "/things";
    data: { body?: never; path?: never; query?: { limit?: number }; url: "/things" };
    responses: { 200: { names: string[] } };
    errors: { 403: { code: string } };
  };
  saveThing: {
    method: "put";
    path: "/things/{id}";
    data: { body: { name: string }; path: { id: string }; query?: never; url: "/things/{id}" };
    responses: { 200: { saved: true } };
    errors: { 500: { code: string } };
  };
  removeThing: {
    method: "delete";
    path: "/things/{id}";
    data: { body?: never; path: { id: string }; query?: never; url: "/things/{id}" };
    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- the generator writes void for no body
    responses: { 204: void };
    errors: { 500: { code: string } };
  };
}

const sent: string[] = [];
const client = createFetchClient<PathsOf<Operations>>({
  baseUrl: "https://workplace.example.com",
  fetch: async (request) => {
    sent.push(`${request.method} ${new URL(request.url).pathname} ${await request.text()}`);
    return request.method === "DELETE" ? new Response(null, { status: 204 }) : Response.json({ saved: true });
  },
});

describe("the client's paths", () => {
  it("sends a body and a path value and types the answer", async () => {
    const { data } = await client.PUT("/things/{id}", { params: { path: { id: "7" } }, body: { name: "a" } });

    expect(sent.at(-1)).toBe('PUT /things/7 {"name":"a"}');
    expect(data).toEqual({ saved: true });
    expectTypeOf(data).toEqualTypeOf<{ saved: true } | undefined>();
  });

  it("types an empty answer", async () => {
    const { response } = await client.DELETE("/things/{id}", { params: { path: { id: "7" } } });

    expect(response.status).toBe(204);
    expectTypeOf<BodyOf<Operations["removeThing"]["responses"][204]>>().toEqualTypeOf<undefined>();
    expectTypeOf<BodyOf<{ saved: true }>>().toEqualTypeOf<{ saved: true }>();
    expectTypeOf<BodyOf<unknown>>().toBeUnknown();
  });

  it("refuses a wrong path, method, body or parameter in the type check", () => {
    const wrongCalls = [
      // @ts-expect-error -- the contract has no such path
      () => client.GET("/nothing"),
      // @ts-expect-error -- the contract has no POST here
      () => client.POST("/things"),
      // @ts-expect-error -- the body's field is called name
      () => client.PUT("/things/{id}", { params: { path: { id: "7" } }, body: { fullName: "a" } }),
      // @ts-expect-error -- the path value is missing
      () => client.DELETE("/things/{id}"),
      // @ts-expect-error -- limit is a number
      () => client.GET("/things", { params: { query: { limit: "7" } } }),
    ];

    expect(wrongCalls).not.toHaveLength(0);
  });
});

describe("the generated list of operations", () => {
  it("names each operation's method, path and types, and leaves out types the generator did not write", () => {
    const spec = { paths: { "/things": { parameters: {}, get: { operationId: "listThings" } } } };
    const types = "export type ListThingsData = {};\nexport type ListThingsResponses = {};\n";

    const text = operationsModule(spec, types);

    expect(text).toContain('import type { ListThingsData, ListThingsResponses } from "./types.gen";');
    expect(text).toContain(
      'listThings: { method: "get"; path: "/things"; data: ListThingsData; responses: ListThingsResponses; errors: Record<never, never> };',
    );
  });

  it("fails on an operation without an operationId", () => {
    expect(() => operationsModule({ paths: { "/things": { get: {} } } }, "")).toThrow("GET /things");
  });
});
