import { parseFrontMatter, type FrontMatterField, type FrontMatterValue } from "./front-matter";
import type { SourceIssue } from "./issues";
import { BLOCK_NAMES, buildCacheLayout, readBlocks, type BlockName, type PromptBlock } from "./prompt-blocks";
import { sha256Hex } from "./sha256";
import { checkSlotName, fillSlots, scanSlots, type SlotValues } from "./slots";

type CacheTtl = "off" | "5m" | "1h";

export interface PromptFile {
  readonly sha256: string;
  readonly frontMatter: Readonly<Record<string, FrontMatterValue>>;
  readonly action: string;
  readonly version: number;
  readonly modelClass: string;
  readonly outputSchema: string | undefined;
  readonly maxOutputTokens: number | undefined;
  readonly temperature: number | undefined;
  readonly cacheTtl: CacheTtl | undefined;
  readonly notes: string | undefined;
  readonly cacheLayout: readonly BlockName[];
  readonly blocks: readonly PromptBlock[];
}

export interface PromptAction {
  readonly actionKey: string;
  readonly modelClass: string;
  readonly modelClassRanks: Readonly<Record<string, number>>;
  readonly outputSchema: string | null;
  readonly maxOutputTokens: number;
  readonly contextSources: readonly string[];
  readonly inputFields: readonly string[];
  readonly schemaNames: readonly string[];
}

export interface PromptTarget {
  readonly promptKey: string;
  readonly version: number;
  readonly action: PromptAction;
}

export interface PromptResult {
  readonly ok: boolean;
  readonly issues: readonly SourceIssue[];
  readonly prompt: PromptFile | undefined;
}

interface PromptBlockOutput {
  readonly name: BlockName;
  readonly text: string;
}

export interface RenderedPrompt {
  readonly blocks: readonly PromptBlockOutput[];
  readonly sha256: string;
  readonly emptySlots: readonly string[];
}

const REQUIRED_FIELDS = ["action", "version", "model_class", "cache_layout"] as const;
const ACTION_NAME = /^[a-z]+(?:\.[a-z_]+)+$/u;
const MODEL_CLASS_NAME = /^[a-z][a-z0-9_]*$/u;
const CACHE_TTLS: readonly CacheTtl[] = ["off", "5m", "1h"];
const PERSON_BLOCK_INDEX = BLOCK_NAMES.indexOf("person");

interface TextRule {
  readonly message: string;
  readonly pattern?: RegExp;
  readonly allowEmpty?: boolean;
}

interface TypedFields {
  readonly action: string | undefined;
  readonly version: number | undefined;
  readonly modelClass: string | undefined;
  readonly outputSchema: string | undefined;
  readonly maxOutputTokens: number | undefined;
  readonly temperature: number | undefined;
  readonly cacheTtl: CacheTtl | undefined;
  readonly notes: string | undefined;
  readonly cacheLayout: readonly string[] | undefined;
}

export function parsePrompt(source: string): PromptResult {
  return analyzePrompt(source, undefined);
}

export function validatePrompt(source: string, target: PromptTarget): PromptResult {
  return analyzePrompt(source, target);
}

function analyzePrompt(source: string, target: PromptTarget | undefined): PromptResult {
  const issues: SourceIssue[] = [];
  const front = parseFrontMatter(source);
  issues.push(...front.issues);
  if (!front.delimited) return { ok: false, issues: sorted(issues), prompt: undefined };

  const fields = new Map(front.fields.map((field) => [field.key, field] as const));
  checkRequiredFields(fields, issues);
  const typed = checkFieldTypes(fields, issues);
  const blocks = readBlocks(front.bodyLines, issues);
  if (blocks.length === 0) {
    issues.push({
      line: front.bodyStartLine,
      code: "block-missing",
      message: "A prompt needs at least one # block.",
    });
  }
  const layoutLine = fields.get("cache_layout")?.line ?? 1;
  const layout = buildCacheLayout(typed.cacheLayout, layoutLine, blocks, issues);
  if (target !== undefined) checkTarget(fields, typed, target, issues);
  checkBlockSlots(blocks, target, issues);

  if (issues.length > 0) return { ok: false, issues: sorted(issues), prompt: undefined };
  const prompt: PromptFile = {
    sha256: sha256Hex(source),
    frontMatter: front.values,
    action: must(typed.action, "action"),
    version: must(typed.version, "version"),
    modelClass: must(typed.modelClass, "model_class"),
    outputSchema: typed.outputSchema,
    maxOutputTokens: typed.maxOutputTokens,
    temperature: typed.temperature,
    cacheTtl: typed.cacheTtl,
    notes: typed.notes,
    cacheLayout: layout,
    blocks,
  };
  return { ok: true, issues: [], prompt };
}

function sorted(issues: SourceIssue[]): SourceIssue[] {
  return issues.sort((a, b) => a.line - b.line);
}

function must<T>(value: T | undefined, name: string): T {
  if (value === undefined) throw new Error(`Prompt passed checks without ${name}.`);
  return value;
}

function checkRequiredFields(fields: ReadonlyMap<string, FrontMatterField>, issues: SourceIssue[]): void {
  for (const key of REQUIRED_FIELDS) {
    if (!fields.has(key)) {
      issues.push({ line: 1, code: "front-matter-missing", message: `Front matter needs "${key}".` });
    }
  }
}

function checkTextField(
  fields: ReadonlyMap<string, FrontMatterField>,
  key: string,
  issues: SourceIssue[],
  rule: TextRule,
): string | undefined {
  const field = fields.get(key);
  if (field === undefined) return undefined;
  if (typeof field.value !== "string") {
    issues.push({ line: field.line, code: "front-matter-type", message: rule.message });
    return undefined;
  }
  const invalidPattern = rule.pattern !== undefined && !rule.pattern.test(field.value);
  const invalidEmpty = rule.allowEmpty !== true && field.value === "";
  if (invalidPattern || invalidEmpty) {
    issues.push({ line: field.line, code: "front-matter-type", message: rule.message });
    return undefined;
  }
  return field.value;
}

function checkIntegerField(
  fields: ReadonlyMap<string, FrontMatterField>,
  key: string,
  minimum: number,
  issues: SourceIssue[],
): number | undefined {
  const field = fields.get(key);
  if (field === undefined) return undefined;
  if (typeof field.value !== "number" || !Number.isInteger(field.value) || field.value < minimum) {
    const message = `${key} must be a whole number of at least ${String(minimum)}.`;
    issues.push({ line: field.line, code: "front-matter-type", message });
    return undefined;
  }
  return field.value;
}

function checkTemperature(field: FrontMatterField | undefined, issues: SourceIssue[]): number | undefined {
  if (field === undefined) return undefined;
  if (
    typeof field.value !== "number" ||
    !Number.isFinite(field.value) ||
    field.value < 0 ||
    field.value > 1.5
  ) {
    issues.push({
      line: field.line,
      code: "front-matter-type",
      message: "temperature must be a number from 0 to 1.5.",
    });
    return undefined;
  }
  return field.value;
}

function checkCacheTtl(field: FrontMatterField | undefined, issues: SourceIssue[]): CacheTtl | undefined {
  if (field === undefined) return undefined;
  if (typeof field.value !== "string") {
    issues.push({ line: field.line, code: "front-matter-type", message: "cache_ttl must be off, 5m or 1h." });
    return undefined;
  }
  const value = CACHE_TTLS.find((ttl) => ttl === field.value);
  if (value === undefined) {
    issues.push({ line: field.line, code: "front-matter-type", message: "cache_ttl must be off, 5m or 1h." });
  }
  return value;
}

function checkLayoutField(
  field: FrontMatterField | undefined,
  issues: SourceIssue[],
): readonly string[] | undefined {
  if (field === undefined) return undefined;
  if (!Array.isArray(field.value)) {
    issues.push({
      line: field.line,
      code: "front-matter-type",
      message: "cache_layout must be a list of block names.",
    });
    return undefined;
  }
  const layout: string[] = [];
  for (const item of field.value as readonly unknown[]) {
    if (typeof item !== "string") {
      issues.push({
        line: field.line,
        code: "front-matter-type",
        message: "cache_layout must list block names.",
      });
      return undefined;
    }
    layout.push(item);
  }
  return layout;
}

function checkFieldTypes(fields: ReadonlyMap<string, FrontMatterField>, issues: SourceIssue[]): TypedFields {
  return {
    action: checkTextField(fields, "action", issues, {
      message: "action must be a name like chat.catch_up.",
      pattern: ACTION_NAME,
    }),
    version: checkIntegerField(fields, "version", 1, issues),
    modelClass: checkTextField(fields, "model_class", issues, {
      message: "model_class must be a class name like small.",
      pattern: MODEL_CLASS_NAME,
    }),
    outputSchema: checkTextField(fields, "output_schema", issues, {
      message: "output_schema must be a schema name.",
    }),
    maxOutputTokens: checkIntegerField(fields, "max_output_tokens", 1, issues),
    temperature: checkTemperature(fields.get("temperature"), issues),
    cacheTtl: checkCacheTtl(fields.get("cache_ttl"), issues),
    notes: checkTextField(fields, "notes", issues, { message: "notes must be text.", allowEmpty: true }),
    cacheLayout: checkLayoutField(fields.get("cache_layout"), issues),
  };
}

function readString(field: FrontMatterField | undefined): string | undefined {
  return field !== undefined && typeof field.value === "string" ? field.value : undefined;
}

function readNumber(field: FrontMatterField | undefined): number | undefined {
  return field !== undefined && typeof field.value === "number" ? field.value : undefined;
}

function checkTarget(
  fields: ReadonlyMap<string, FrontMatterField>,
  typed: TypedFields,
  target: PromptTarget,
  issues: SourceIssue[],
): void {
  checkIdentity(fields, target, issues);
  checkModelClass(fields, typed, target, issues);
  checkOutputSchema(fields, typed, target, issues);
  checkMaxTokens(fields, typed, target, issues);
}

function checkIdentity(
  fields: ReadonlyMap<string, FrontMatterField>,
  target: PromptTarget,
  issues: SourceIssue[],
): void {
  const actionField = fields.get("action");
  const action = readString(actionField);
  if (actionField !== undefined && action !== undefined) {
    const belongs = target.promptKey === action || target.promptKey.startsWith(`${action}.`);
    if (action !== target.action.actionKey || !belongs) {
      issues.push({
        line: actionField.line,
        code: "action-mismatch",
        message: `action "${action}" must match the prompt folder "${target.promptKey}" or its parent action.`,
      });
    }
  }
  const versionField = fields.get("version");
  const version = readNumber(versionField);
  if (versionField !== undefined && version !== undefined && version !== target.version) {
    issues.push({
      line: versionField.line,
      code: "version-mismatch",
      message: `version ${String(version)} must match the file name v${String(target.version)}.md.`,
    });
  }
}

function checkModelClass(
  fields: ReadonlyMap<string, FrontMatterField>,
  typed: TypedFields,
  target: PromptTarget,
  issues: SourceIssue[],
): void {
  const field = fields.get("model_class");
  if (field === undefined || typed.modelClass === undefined) return;
  const rank = target.action.modelClassRanks[typed.modelClass];
  const actionRank = target.action.modelClassRanks[target.action.modelClass];
  if (rank === undefined) {
    issues.push({
      line: field.line,
      code: "model-class-unknown",
      message: `Unknown model class "${typed.modelClass}".`,
    });
  } else if (actionRank !== undefined && rank < actionRank) {
    issues.push({
      line: field.line,
      code: "model-class-weaker",
      message: `model_class "${typed.modelClass}" is weaker than the action's "${target.action.modelClass}".`,
    });
  }
}

function checkOutputSchema(
  fields: ReadonlyMap<string, FrontMatterField>,
  typed: TypedFields,
  target: PromptTarget,
  issues: SourceIssue[],
): void {
  const field = fields.get("output_schema");
  const line = field?.line ?? 1;
  const expected = target.action.outputSchema;
  if (expected === null) {
    if (typed.outputSchema !== undefined) {
      issues.push({
        line,
        code: "output-schema-mismatch",
        message: `Action "${target.action.actionKey}" has no output schema; remove output_schema.`,
      });
    }
    return;
  }
  if (typed.outputSchema !== expected) {
    issues.push({
      line,
      code: "output-schema-mismatch",
      message: `output_schema must be "${expected}", the action's schema.`,
    });
  }
  if (!target.action.schemaNames.includes(expected)) {
    issues.push({
      line,
      code: "output-schema-missing-file",
      message: `Output schema "${expected}" has no file in lib/wp/ai/schemas.`,
    });
  }
}

function checkMaxTokens(
  fields: ReadonlyMap<string, FrontMatterField>,
  typed: TypedFields,
  target: PromptTarget,
  issues: SourceIssue[],
): void {
  const field = fields.get("max_output_tokens");
  if (field === undefined || typed.maxOutputTokens === undefined) return;
  if (typed.maxOutputTokens > target.action.maxOutputTokens) {
    issues.push({
      line: field.line,
      code: "max-output-tokens",
      message: `max_output_tokens ${String(typed.maxOutputTokens)} is above the action's ${String(target.action.maxOutputTokens)}.`,
    });
  }
}

function checkBlockSlots(
  blocks: readonly PromptBlock[],
  target: PromptTarget | undefined,
  issues: SourceIssue[],
): void {
  for (const block of blocks) {
    const scanned = scanSlots(block.text, block.textLine);
    issues.push(...scanned.issues);
    const rules = {
      contextSources: target?.action.contextSources,
      inputFields: target?.action.inputFields,
      allowTimeSlots: BLOCK_NAMES.indexOf(block.name) >= PERSON_BLOCK_INDEX,
    };
    for (const token of scanned.tokens) {
      const problem = checkSlotName(token.name, rules);
      if (problem !== undefined)
        issues.push({ line: token.line, code: problem.code, message: problem.message });
    }
  }
}

export function renderPrompt(prompt: PromptFile, values: SlotValues): RenderedPrompt {
  const byName = new Map(prompt.blocks.map((block) => [block.name, block] as const));
  const emptySlots: string[] = [];
  const blocks = prompt.cacheLayout.map((name) => {
    const block = byName.get(name);
    if (block === undefined) throw new Error(`Prompt has no "${name}" block.`);
    const filled = fillSlots(block.text, values);
    for (const slot of filled.emptySlots) {
      if (!emptySlots.includes(slot)) emptySlots.push(slot);
    }
    return { name, text: filled.text };
  });
  return { blocks, sha256: prompt.sha256, emptySlots };
}
