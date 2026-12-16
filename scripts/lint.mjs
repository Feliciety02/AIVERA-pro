import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import ts from "typescript";

/** Small dependency-free lint gate for rules not covered by the strict TypeScript build. */
const roots = ["src", "server/src", "scripts"];
const diagnostics = [];

async function filesUnder(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const name = path.join(dir, entry.name);
    if (entry.isDirectory()) return filesUnder(name);
    return /\.[cm]?[jt]sx?$/.test(entry.name) ? [name] : [];
  }));
  return nested.flat();
}

function report(file, source, position, message) {
  const { line, character } = source.getLineAndCharacterOfPosition(position);
  diagnostics.push(`${file}:${line + 1}:${character + 1} ${message}`);
}

function attribute(node, name) {
  return node.attributes.properties.find((item) => ts.isJsxAttribute(item) && item.name.text === name);
}

for (const file of [...(await Promise.all(roots.map(filesUnder))).flat(), "vite.config.ts"]) {
  const contents = await readFile(file, "utf8");
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : file.endsWith(".jsx") ? ts.ScriptKind.JSX : file.endsWith(".ts") ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  const source = ts.createSourceFile(file, contents, ts.ScriptTarget.Latest, true, kind);

  for (const error of source.parseDiagnostics) report(file, source, error.start ?? 0, ts.flattenDiagnosticMessageText(error.messageText, " "));
  const blockedText = new RegExp("@ts" + "-ignore|^(?:<{7}|={7}|>{7})(?:\\s|$)", "gm");
  for (const match of contents.matchAll(blockedText)) report(file, source, match.index, `Avoid ${match[0].trim()} in source`);

  function visit(node) {
    if (ts.isDebuggerStatement(node)) report(file, source, node.getStart(source), "Remove debugger statement");
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "eval") report(file, source, node.getStart(source), "Avoid eval()");
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "Function") report(file, source, node.getStart(source), "Avoid new Function()");
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source).toLowerCase();
      if (tag === "img" && !attribute(node, "alt")) report(file, source, node.getStart(source), "Image needs alt text");
      if (tag === "a") {
        const target = attribute(node, "target");
        if (target?.initializer && ts.isStringLiteral(target.initializer) && target.initializer.text === "_blank") {
          const rel = attribute(node, "rel");
          if (!rel?.initializer || !ts.isStringLiteral(rel.initializer) || !/\bnoopener\b/.test(rel.initializer.text))
            report(file, source, node.getStart(source), "External link needs rel=\"noopener\"");
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

if (diagnostics.length) {
  console.error(diagnostics.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Lint passed: syntax, unsafe code, merge markers, image labels, and external link safety.");
}
