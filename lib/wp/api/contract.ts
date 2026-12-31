import * as z from "zod";
import type { Operations } from "./generated/operations.gen";
import * as generated from "./generated/zod.gen";

export type OperationId = keyof Operations;

export interface OperationContract {
  readonly body?: z.ZodType | undefined;
  readonly query?: z.ZodType | undefined;
  readonly params?: z.ZodType | undefined;
  readonly response: z.ZodType;
}

/** The generated validators of one operation, found by the generator's names (`zGetHealthResponse`). */
export function contractOf(
  operationId: string,
  schemas: Readonly<Record<string, unknown>> = generated,
): OperationContract {
  const name = `z${operationId.charAt(0).toUpperCase()}${operationId.slice(1)}`;
  const find = (part: string): z.ZodType | undefined => {
    const schema = schemas[`${name}${part}`];
    return schema instanceof z.ZodType ? schema : undefined;
  };
  const response = find("Response");
  if (response === undefined) throw new Error(`No generated validator for operation ${operationId}`);
  return { body: find("Body"), query: find("Query"), params: find("Path"), response };
}
