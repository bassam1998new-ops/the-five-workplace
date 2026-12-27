interface SchemaIssue {
  readonly path: string;
  readonly message: string;
}

export interface StrictSchemaResult {
  readonly ok: boolean;
  readonly issues: readonly SchemaIssue[];
}

type JsonObject = Record<string, unknown>;

const SCHEMA_MAPS = [
  "properties",
  "patternProperties",
  "$defs",
  "definitions",
  "dependentSchemas",
  "dependencies",
] as const;
const SCHEMA_LISTS = ["anyOf", "oneOf", "allOf", "prefixItems"] as const;
const SCHEMA_SINGLES = [
  "items",
  "additionalProperties",
  "not",
  "if",
  "then",
  "else",
  "contains",
  "propertyNames",
  "unevaluatedProperties",
  "unevaluatedItems",
] as const;

type CaseStyle = "lower" | "upper" | "title" | "camel" | "other";

function isRecord(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unknownList(value: unknown): readonly unknown[] | undefined {
  return Array.isArray(value) ? (value as readonly unknown[]) : undefined;
}

function isObjectSchema(schema: JsonObject): boolean {
  const type = schema["type"];
  const types = unknownList(type);
  const hasObjectType = types?.some((entry) => entry === "object") ?? false;
  return type === "object" || hasObjectType || isRecord(schema["properties"]);
}

function stringList(value: unknown, path: string, issues: SchemaIssue[]): string[] | undefined {
  const items = unknownList(value);
  if (items === undefined) {
    issues.push({ path, message: "required must be a list of property names." });
    return undefined;
  }
  const names: string[] = [];
  for (const item of items) {
    if (typeof item !== "string") {
      issues.push({ path, message: "required must be a list of property names." });
      return undefined;
    }
    names.push(item);
  }
  return names;
}

function checkObjectKeywords(schema: JsonObject, path: string, issues: SchemaIssue[]): void {
  if (!isObjectSchema(schema)) return;
  if (schema["additionalProperties"] !== false) {
    issues.push({
      path: `${path}.additionalProperties`,
      message: "Every object schema must set additionalProperties: false for strict mode.",
    });
  }
  const properties = schema["properties"];
  if (properties !== undefined && !isRecord(properties)) {
    issues.push({ path: `${path}.properties`, message: "properties must be an object of schemas." });
  }
  checkRequired(isRecord(properties) ? properties : undefined, schema["required"], path, issues);
}

function checkRequired(
  props: JsonObject | undefined,
  rawRequired: unknown,
  path: string,
  issues: SchemaIssue[],
): void {
  if (rawRequired === undefined && props === undefined) return;
  const required = rawRequired === undefined ? [] : stringList(rawRequired, `${path}.required`, issues);
  if (required === undefined || props === undefined) return;
  for (const name of Object.keys(props)) {
    if (!required.includes(name)) {
      issues.push({
        path: `${path}.required`,
        message: `Every property must be listed in required: missing "${name}".`,
      });
    }
  }
  for (const name of required) {
    if (!Object.hasOwn(props, name)) {
      issues.push({
        path: `${path}.required`,
        message: `required lists "${name}", which is not a property.`,
      });
    }
  }
  if (new Set(required).size !== required.length) {
    issues.push({ path: `${path}.required`, message: "required lists a property more than once." });
  }
}

function caseStyle(value: string): CaseStyle {
  const hasUpper = /[A-Z]/u.test(value);
  const hasLower = /[a-z]/u.test(value);
  if (!hasUpper) return hasLower ? "lower" : "other";
  if (!hasLower) return "upper";
  const first = /[A-Za-z]/u.exec(value)?.[0] ?? "";
  return first === first.toUpperCase() ? "title" : "camel";
}

function checkEnum(value: unknown, path: string, issues: SchemaIssue[]): void {
  const items = unknownList(value);
  if (items === undefined || items.length === 0) {
    issues.push({ path: `${path}.enum`, message: "enum must be a non-empty list of strings." });
    return;
  }
  const values: string[] = [];
  for (const item of items) {
    if (typeof item !== "string" || item.trim() === "") {
      issues.push({ path: `${path}.enum`, message: "Every enum value must be a non-empty string." });
      return;
    }
    values.push(item);
  }
  if (new Set(values.map(caseStyle)).size > 1) {
    issues.push({ path: `${path}.enum`, message: "Enum values must use one fixed case." });
  }
  const lowered = values.map((item) => item.toLowerCase());
  if (new Set(lowered).size !== lowered.length) {
    issues.push({ path: `${path}.enum`, message: "Enum values must not differ only by case." });
  }
}

function resolvePointer(root: JsonObject, ref: string): boolean {
  if (ref === "#") return true;
  const parts = ref
    .slice(2)
    .split("/")
    .map((part) => part.replace(/~1/gu, "/").replace(/~0/gu, "~"));
  let current: unknown = root;
  for (const part of parts) {
    const list = unknownList(current);
    if (list !== undefined) {
      const index = Number(part);
      if (!Number.isInteger(index) || index < 0 || index >= list.length) return false;
      current = list[index];
      continue;
    }
    if (!isRecord(current) || !Object.hasOwn(current, part)) return false;
    current = current[part];
  }
  return current !== undefined;
}

function checkRef(ref: unknown, root: JsonObject, path: string, issues: SchemaIssue[]): void {
  if (typeof ref !== "string") {
    issues.push({ path: `${path}.$ref`, message: "$ref must be a string." });
    return;
  }
  if (ref !== "#" && !ref.startsWith("#/")) {
    issues.push({
      path: `${path}.$ref`,
      message: `$ref "${ref}" must point inside the same file; external refs are not allowed.`,
    });
    return;
  }
  if (!resolvePointer(root, ref)) {
    issues.push({ path: `${path}.$ref`, message: `$ref "${ref}" does not resolve inside the file.` });
  }
}

function visitChild(value: unknown, path: string, root: JsonObject, issues: SchemaIssue[]): void {
  if (isRecord(value)) visitSchema(value, path, root, issues);
}

function walkChildren(schema: JsonObject, path: string, root: JsonObject, issues: SchemaIssue[]): void {
  for (const keyword of SCHEMA_MAPS) {
    const map = schema[keyword];
    if (!isRecord(map)) continue;
    for (const [key, child] of Object.entries(map)) {
      visitChild(child, `${path}.${keyword}.${key}`, root, issues);
    }
  }
  for (const keyword of SCHEMA_LISTS) {
    const list = unknownList(schema[keyword]);
    if (list === undefined) continue;
    for (const [index, child] of list.entries()) {
      visitChild(child, `${path}.${keyword}[${String(index)}]`, root, issues);
    }
  }
  for (const keyword of SCHEMA_SINGLES) {
    const child = schema[keyword];
    const tuple = unknownList(child);
    if (tuple !== undefined) {
      for (const [index, item] of tuple.entries()) {
        visitChild(item, `${path}.${keyword}[${String(index)}]`, root, issues);
      }
      continue;
    }
    visitChild(child, `${path}.${keyword}`, root, issues);
  }
}

function visitSchema(schema: JsonObject, path: string, root: JsonObject, issues: SchemaIssue[]): void {
  if (Object.hasOwn(schema, "$ref")) checkRef(schema["$ref"], root, path, issues);
  if (Object.hasOwn(schema, "enum")) checkEnum(schema["enum"], path, issues);
  checkObjectKeywords(schema, path, issues);
  walkChildren(schema, path, root, issues);
}

export function checkStrictSchema(schema: unknown): StrictSchemaResult {
  const issues: SchemaIssue[] = [];
  if (!isRecord(schema)) {
    issues.push({ path: "$", message: "A JSON Schema must be an object." });
    return { ok: false, issues };
  }
  visitSchema(schema, "$", schema, issues);
  return { ok: issues.length === 0, issues };
}
