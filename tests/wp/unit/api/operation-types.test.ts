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
  const json = { content: { "application/json": {} } };
  const typesOf = (...names: string[]) => names.map((name) => `export type ${name} = {};\n`).join("");
  const specOf = (operation: object, components: object = {}) => ({
    paths: { "/things": { get: { operationId: "listThings", ...operation } } },
    components,
  });

  it("names each operation's method, path and types", () => {
    const spec = specOf({ responses: { 200: json, 500: { $ref: "#/components/responses/Failed" } } });
    const types = typesOf("ListThingsData", "ListThingsResponses", "ListThingsErrors");

    expect(operationsModule(spec, types)).toContain(
      'listThings: { method: "get"; path: "/things"; data: ListThingsData; responses: ListThingsResponses; errors: ListThingsErrors };',
    );
  });

  it("leaves out the errors of an operation that declares none", () => {
    const text = operationsModule(
      specOf({ responses: { 204: {} } }),
      typesOf("ListThingsData", "ListThingsResponses"),
    );

    expect(text).toContain('import type { ListThingsData, ListThingsResponses } from "./types.gen";');
    expect(text).toContain("errors: Record<never, never>");
  });

  it.each([
    ["no operationId", specOf({ operationId: undefined }), "GET /things has no operationId"],
    [
      "an answer that is not JSON",
      specOf({ responses: { 200: { content: { "text/csv": {} } } } }),
      "text/csv",
    ],
    [
      "a shared body that is not JSON",
      specOf(
        { requestBody: { $ref: "#/components/requestBodies/Upload" } },
        { requestBodies: { Upload: { content: { "multipart/form-data": {} } } } },
      ),
      "multipart/form-data",
    ],
    ["an empty answer other than 204", specOf({ responses: { 202: {} } }), "answer 202 has no body"],
    ["a schema with the name of its type", specOf({}, { schemas: { ListThingsData: {} } }), "rename it"],
    [
      "a type the generator did not write",
      specOf({ responses: { 200: json } }),
      "wrote no ListThingsResponses",
    ],
  ])("refuses %s", (_case, spec, message) => {
    expect(() => operationsModule(spec, typesOf("ListThingsData"))).toThrow(message);
  });
});
