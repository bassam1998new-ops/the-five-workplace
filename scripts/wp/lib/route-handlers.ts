import ts from "typescript";

export const METHODS: readonly string[] = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];

const KIT_MODULE = /(?:^|\/)lib\/wp\/api(?:\/index)?$/u;

export interface Handler {
  readonly method: string;
  /** Null when the export is not a `defineRoute({ operationId })` call of the route kit. */
  readonly operationId: string | null;
}

export interface RouteModule {
  readonly handlers: readonly Handler[];
  /** `export * from` could add handlers that this file does not name. */
  readonly exportsAll: boolean;
}

/** The local names under which the file imports the kit's `defineRoute`. */
function kitNames(source: ts.SourceFile): Set<string> {
  const names = new Set<string>();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const bindings = statement.importClause?.namedBindings;
    if (!KIT_MODULE.test(statement.moduleSpecifier.text) || !bindings || !ts.isNamedImports(bindings))
      continue;
    for (const element of bindings.elements) {
      if ((element.propertyName ?? element.name).text === "defineRoute") names.add(element.name.text);
    }
  }
  return names;
}

function operationIdOf(value: ts.Expression | undefined, kit: ReadonlySet<string>): string | null {
  if (!value || !ts.isCallExpression(value) || !ts.isIdentifier(value.expression)) return null;
  const [config] = value.arguments;
  if (!kit.has(value.expression.text) || !config || !ts.isObjectLiteralExpression(config)) return null;
  for (const property of config.properties) {
    if (!ts.isPropertyAssignment(property) || property.name.getText() !== "operationId") continue;
    return ts.isStringLiteral(property.initializer) ? property.initializer.text : null;
  }
  return null;
}

function isExported(statement: ts.Statement): boolean {
  if (!ts.canHaveModifiers(statement)) return false;
  return ts.getModifiers(statement)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword) ?? false;
}

function boundNames(name: ts.BindingName): string[] {
  if (ts.isIdentifier(name)) return [name.text];
  return name.elements.flatMap((element) => (ts.isBindingElement(element) ? boundNames(element.name) : []));
}

function exportedBy(statement: ts.Statement, kit: ReadonlySet<string>): Handler[] {
  if (ts.isExportDeclaration(statement)) {
    const clause = statement.exportClause;
    if (!clause || !ts.isNamedExports(clause)) return [];
    return clause.elements.map(({ name }) => ({ method: name.text, operationId: null }));
  }
  if (!isExported(statement)) return [];
  if (ts.isFunctionDeclaration(statement)) {
    return [{ method: statement.name?.text ?? "", operationId: null }];
  }
  if (!ts.isVariableStatement(statement)) return [];
  return statement.declarationList.declarations.flatMap(({ name, initializer }) =>
    boundNames(name).map((method) => ({
      method,
      operationId: ts.isIdentifier(name) ? operationIdOf(initializer, kit) : null,
    })),
  );
}

/** Reads a route file's HTTP handlers from its syntax tree, without running it. */
export function readRouteModule(fileName: string, text: string): RouteModule {
  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
  const kit = kitNames(source);
  return {
    handlers: source.statements
      .flatMap((statement) => exportedBy(statement, kit))
      .filter(({ method }) => METHODS.includes(method)),
    exportsAll: source.statements.some(
      (statement) => ts.isExportDeclaration(statement) && statement.exportClause === undefined,
    ),
  };
}
