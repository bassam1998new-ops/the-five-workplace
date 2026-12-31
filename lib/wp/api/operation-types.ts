interface Operation {
  readonly method: string;
  readonly path: string;
  readonly data: object;
  readonly responses: object;
  readonly errors: object;
}

type Part<Data, Key extends string> = Data extends Partial<Record<Key, infer Value>> ? Value : never;
type IsOptional<Data, Key extends string> = Data extends Record<Key, unknown> ? false : true;
type Parameter<Data, Key extends string, Name extends string> =
  IsOptional<Data, Key> extends true ? Partial<Record<Name, Part<Data, Key>>> : Record<Name, Part<Data, Key>>;

type Json<Body> = [Body] extends [never] ? never : { content: { "application/json": Body } };
type RequestBody<Data> =
  IsOptional<Data, "body"> extends true
    ? { requestBody?: Json<Exclude<Part<Data, "body">, undefined>> }
    : { requestBody: Json<Part<Data, "body">> };

/** The body of an answer; the generator writes `void` for one without a body, which nobody can send. */
export type BodyOf<Answer> = unknown extends Answer
  ? Answer
  : Answer extends unknown
    ? undefined extends Answer
      ? undefined
      : Answer
    : never;

type Answers<Statuses> = {
  [Status in keyof Statuses]: [BodyOf<Statuses[Status]>] extends [undefined]
    ? { content?: never }
    : Json<Statuses[Status]>;
};

type Call<Op extends Operation> = RequestBody<Op["data"]> & {
  parameters: Parameter<Op["data"], "query", "query"> &
    Parameter<Op["data"], "path", "path"> &
    Parameter<Op["data"], "headers", "header">;
  responses: Answers<Op["responses"]> & Answers<Op["errors"]>;
};

/** The operations of the contract, grouped by path and method as openapi-fetch reads them. */
export type PathsOf<Operations extends { [Id in keyof Operations]: Operation }> = {
  [Path in Operations[keyof Operations]["path"]]: {
    [Id in keyof Operations as Operations[Id]["path"] extends Path ? Operations[Id]["method"] : never]: Call<
      Operations[Id]
    >;
  };
};
