import { parse } from "yaml";

export const SPEC_FILE = "openapi/workplace.v1.yaml";

export interface Spec {
  readonly info?: Readonly<Record<string, unknown>>;
  readonly paths?: Readonly<Record<string, Readonly<Record<string, { readonly operationId?: string }>>>>;
}

export function parseSpec(text: string): Spec {
  return parse(text) as Spec;
}
