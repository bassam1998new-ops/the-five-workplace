import type { NextRequest } from "next/server";
import { contractOf, type OperationContract, type OperationId } from "./contract";
import { raisedError, type RaisedStatuses } from "./core-errors";
import { isDevelopmentOrTest } from "./environment";
import { errorResponse, WpError } from "./errors";
import type { operations } from "./generated/types.gen";
import { bodyOf, checked, fromText, queryOf } from "./input";
import { reportFailure } from "./report";
import { requestIdFrom } from "./request-id";

type JsonOf<T> = T extends { content: { "application/json": infer Body } } ? Body : undefined;
type Declared<T> = [Exclude<T, undefined>] extends [never] ? undefined : Exclude<T, undefined>;
type SuccessStatus<Op extends OperationId> = Extract<
  keyof operations[Op]["responses"],
  200 | 201 | 202 | 204
>;

export type RequestOf<Op extends OperationId> = JsonOf<Declared<operations[Op]["requestBody"]>>;
export type QueryOf<Op extends OperationId> = Declared<operations[Op]["parameters"]["query"]>;
export type ParamsOf<Op extends OperationId> = Declared<operations[Op]["parameters"]["path"]>;
export type ResponseOf<Op extends OperationId> = JsonOf<operations[Op]["responses"][SuccessStatus<Op>]>;

export interface RouteContext<Body, Query, Params> {
  readonly req: NextRequest;
  readonly body: Body;
  readonly query: Query;
  readonly params: Params;
  readonly requestId: string;
}

export interface RouteResult<Status, Body> {
  readonly status: Status;
  readonly body?: Body;
  readonly headers?: Record<string, string>;
}

export interface RouteConfig<Context, Result> {
  readonly operationId: string;
  /** Signed-in and service callers arrive with WP-4; until then a route can only be public. */
  readonly auth: "none";
  readonly errors?: RaisedStatuses;
  readonly handler: (context: Context) => Promise<Result>;
}

interface Segments {
  readonly params: Promise<Record<string, string>>;
}

async function contextFor(
  req: NextRequest,
  contract: OperationContract,
  segments: Segments,
  requestId: string,
) {
  const { body, query, params } = contract;
  return {
    req,
    requestId,
    params: params && checked(params, fromText(params, await segments.params), "path"),
    query: query && checked(query, fromText(query, queryOf(req.url)), "query"),
    body: body && checked(body, await bodyOf(req), "body"),
  };
}

function successResponse(
  result: RouteResult<number, unknown>,
  contract: OperationContract,
  requestId: string,
) {
  const { status, body, headers } = result;
  const text = body === undefined ? undefined : JSON.stringify(body);
  // In production a drifted answer still reaches the caller; development and tests fail on it.
  if (isDevelopmentOrTest()) contract.response.parse(text === undefined ? undefined : JSON.parse(text));
  const sent = new Headers(headers);
  sent.set("X-Request-Id", requestId);
  if (text !== undefined) sent.set("Content-Type", "application/json");
  return new Response(text ?? null, { status, headers: sent });
}

async function failureResponse(
  error: unknown,
  raised: RaisedStatuses,
  operationId: string,
  requestId: string,
): Promise<Response> {
  const known = error instanceof WpError ? error : raisedError(error, raised);
  if (known !== null && known.status < 500) return errorResponse(known, requestId);
  await reportFailure({ requestId, operationId, error });
  return errorResponse(known ?? new WpError("WP_INTERNAL", 500), requestId);
}

/** Turns a handler into a Next.js route function that keeps the contract of one operation. */
export function handleRoute<Body, Query, Params>(
  config: RouteConfig<RouteContext<Body, Query, Params>, RouteResult<number, unknown>>,
  contract: OperationContract,
): (req: NextRequest, segments: Segments) => Promise<Response> {
  return async (req, segments) => {
    const requestId = requestIdFrom(req.headers);
    let result: RouteResult<number, unknown>;
    try {
      const context = await contextFor(req, contract, segments, requestId);
      result = await config.handler(context as RouteContext<Body, Query, Params>);
    } catch (error: unknown) {
      return failureResponse(error, config.errors ?? {}, config.operationId, requestId);
    }
    return successResponse(result, contract, requestId);
  };
}

export function defineRoute<Op extends OperationId>(
  config: RouteConfig<
    RouteContext<RequestOf<Op>, QueryOf<Op>, ParamsOf<Op>>,
    RouteResult<SuccessStatus<Op>, ResponseOf<Op>>
  > & { readonly operationId: Op },
): (req: NextRequest, segments: Segments) => Promise<Response> {
  return handleRoute(config, contractOf(config.operationId));
}
