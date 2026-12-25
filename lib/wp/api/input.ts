import * as z from "zod";
import { WpError } from "./errors";

type Raw = Readonly<Record<string, string | readonly string[]>>;
type Part = "body" | "query" | "path";

interface JsonShape {
  readonly type?: unknown;
  readonly properties?: Readonly<Record<string, JsonShape>>;
  readonly items?: JsonShape;
}

function invalid(issues: readonly { in: Part; path: string; message: string }[]): WpError {
  return new WpError("WP_VALIDATION", 400, { issues });
}

export function checked(schema: z.ZodType, value: unknown, part: Part): unknown {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  throw invalid(
    result.error.issues.map(({ path, message }) => ({ in: part, path: path.join("."), message })),
  );
}

function scalar(text: string, type: unknown): unknown {
  if ((type === "integer" || type === "number") && text.trim() !== "" && !Number.isNaN(Number(text))) {
    return Number(text);
  }
  if (type === "boolean" && (text === "true" || text === "false")) return text === "true";
  return text;
}

/**
 * A query string and a path carry only text, and the generated validators expect numbers, booleans
 * and lists. What does not convert stays text, so the validator reports it.
 */
export function fromText(schema: z.ZodType, raw: Raw): Record<string, unknown> {
  const { properties = {} } = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) as JsonShape;
  return Object.fromEntries(
    Object.entries(raw).map(([key, value]) => {
      const shape = properties[key];
      const texts = typeof value === "string" ? [value] : value;
      if (shape?.type === "array") return [key, texts.map((text) => scalar(text, shape.items?.type))];
      return [key, typeof value === "string" ? scalar(value, shape?.type) : value];
    }),
  );
}

export function queryOf(url: string): Raw {
  const params = new URL(url).searchParams;
  return Object.fromEntries(
    [...new Set(params.keys())].map((key) => {
      const values = params.getAll(key);
      return [key, values.length === 1 ? (values[0] ?? "") : values];
    }),
  );
}

export async function bodyOf(request: Request): Promise<unknown> {
  const text = await request.text();
  try {
    return JSON.parse(text) as unknown;
  } catch (error: unknown) {
    if (!(error instanceof SyntaxError)) throw error;
    throw invalid([{ in: "body", path: "", message: "The body is not JSON." }]);
  }
}
