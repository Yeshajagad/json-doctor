export interface JsonErrorDetail {
  message: string;
  line: number;
  column: number;
  offset: number;
  hint: string;
  snippet: string;
}

export interface JsonStats {
  rawBytes: number;
  minifiedBytes: number;
  savingsPercent: number;
  keys: number;
  maxDepth: number;
  rootType: string;
  totalValues: number;
  objectCount: number;
  arrayCount: number;
  stringCount: number;
  numberCount: number;
  booleanCount: number;
  nullCount: number;
  maxArrayLength: number;
  maxObjectSize: number;
  emptyContainers: number;
}

export type ValidationResult =
  | { valid: true; value: unknown; stats: JsonStats }
  | { valid: false; error: JsonErrorDetail };

export interface FormatOptions {
  indent: 2 | 4 | "tab";
  sortKeys?: boolean;
}

interface Location {
  line: number;
  column: number;
  offset: number;
}

type DiagnosticCategory =
  | "unexpected-end"
  | "trailing-comma"
  | "duplicate-comma"
  | "unquoted-property"
  | "missing-colon"
  | "missing-comma"
  | "mismatched-closer"
  | "extra-content"
  | "invalid-number-literal"
  | "invalid-string"
  | "unknown";

type LocationSource =
  | "parser-offset"
  | "parser-line-column"
  | "fallback-detected"
  | "eof-fallback";

interface DiagnosticLocation {
  location: Location;
  source: LocationSource;
  category: DiagnosticCategory;
}

function offsetToLineCol(
  text: string,
  offset: number,
): { line: number; column: number } {
  const safeOffset = Math.max(0, Math.min(Math.trunc(offset), text.length));
  let line = 1;
  let column = 1;

  for (let i = 0; i < safeOffset; i++) {
    if (text[i] === "\r") {
      if (text[i + 1] === "\n" && i + 1 < safeOffset) i++;
      line++;
      column = 1;
    } else if (text[i] === "\n") {
      line++;
      column = 1;
    } else {
      column++;
    }
  }

  return { line, column };
}

function lineColToOffset(
  text: string,
  targetLine: number,
  targetColumn: number,
): number {
  const line = Math.max(1, Math.trunc(targetLine));
  const column = Math.max(1, Math.trunc(targetColumn));
  let currentLine = 1;
  let currentColumn = 1;

  for (let i = 0; i < text.length; i++) {
    if (currentLine === line && currentColumn === column) return i;
    if (text[i] === "\r") {
      if (text[i + 1] === "\n") i++;
      currentLine++;
      currentColumn = 1;
    } else if (text[i] === "\n") {
      currentLine++;
      currentColumn = 1;
    } else {
      currentColumn++;
    }
  }

  return text.length;
}

function buildSnippet(text: string, line: number, column: number): string {
  const lines = text.split(/\r\n|\r|\n/);
  const start = Math.max(0, line - 2);
  const end = Math.min(lines.length - 1, line);
  const output: string[] = [];

  for (let i = start; i <= end; i++) {
    // Tabs count as one logical column, so render them as one cell here too.
    const displayLine = lines[i].replace(/\t/g, " ");
    output.push(`${String(i + 1).padStart(4, " ")} | ${displayLine}`);
    if (i + 1 === line) {
      output.push(`     | ${" ".repeat(Math.max(0, column - 1))}^`);
    }
  }

  return output.join("\n");
}

function classifyParserError(message: string): DiagnosticCategory {
  const normalized = message.toLowerCase();
  if (/unexpected end|end of json|unterminated/.test(normalized)) {
    return "unexpected-end";
  }
  if (/trailing comma/.test(normalized)) return "trailing-comma";
  if (/unexpected comma|double comma|expected value after comma/.test(normalized)) {
    return "duplicate-comma";
  }
  if (/property name|quoted property|double-quoted property/.test(normalized)) {
    return "unquoted-property";
  }
  if (/expected\s*['"]?:['"]?|expected colon|missing colon/.test(normalized)) {
    return "missing-colon";
  }
  if (/expected\s*['"]?,['"]?|expected comma|missing comma/.test(normalized)) {
    return "missing-comma";
  }
  if (/unexpected.*(?:closing|brace|bracket)|mismatched.*(?:brace|bracket)/.test(normalized)) {
    return "mismatched-closer";
  }
  if (/after the top-level value|after.*json value|unexpected non-whitespace/.test(normalized)) {
    return "extra-content";
  }
  if (/number|literal|digit/.test(normalized) && /expected|invalid|unexpected/.test(normalized)) {
    return "invalid-number-literal";
  }
  if (/escape|escaped character|control character|invalid string/.test(normalized)) {
    return "invalid-string";
  }
  return "unknown";
}

function getNormalizedMessage(category: DiagnosticCategory): string {
  switch (category) {
    case "unexpected-end":
      return "Unexpected end of JSON input.";
    case "trailing-comma":
      return "Trailing comma is not allowed in JSON.";
    case "duplicate-comma":
      return "Unexpected comma or missing value in JSON.";
    case "unquoted-property":
      return "Object property names must be enclosed in double quotes.";
    case "missing-colon":
      return "Expected ':' after an object property name.";
    case "missing-comma":
      return "Expected ',' between JSON values or object properties.";
    case "mismatched-closer":
      return "Unexpected or mismatched closing delimiter.";
    case "extra-content":
      return "Unexpected content after the top-level JSON value.";
    case "invalid-number-literal":
      return "Invalid JSON number or literal.";
    case "invalid-string":
      return "Invalid escape sequence or unescaped control character in a JSON string.";
    default:
      return "Invalid JSON syntax.";
  }
}

function inferHint(category: DiagnosticCategory): string {
  switch (category) {
    case "unexpected-end":
      return 'The JSON ended unexpectedly. Check for a missing value, quote, brace "}", or bracket "]".';
    case "trailing-comma":
      return "Trailing comma detected. Remove the comma before the closing brace or bracket.";
    case "duplicate-comma":
      return "Check for an extra comma or a missing value.";
    case "unquoted-property":
      return 'Wrap the object property name in double quotes (for example, "key").';
    case "missing-colon":
      return "Add a colon after the object property name.";
    case "missing-comma":
      return "Add a comma between the JSON values or object properties.";
    case "mismatched-closer":
      return "Check that each closing brace or bracket matches its opening delimiter.";
    case "extra-content":
      return "A JSON document must contain exactly one top-level value.";
    case "invalid-number-literal":
      return "Check that the number or literal follows JSON syntax.";
    case "invalid-string":
      return "Use a valid JSON escape sequence, such as \\\\ or \\n.";
    default:
      return "Check the JSON syntax around the highlighted line and column.";
  }
}

function findCommonSyntaxError(
  text: string,
): { offset: number; endOffset: number; category: DiagnosticCategory } | undefined {
  const closers: string[] = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === "{" || char === "[") {
      closers.push(char === "{" ? "}" : "]");
      continue;
    }

    if (char === "," || char === "}" || char === "]") {
      let next = i + 1;
      while (/\s/.test(text[next] ?? "") && next < text.length) next++;

      if (char === "," && text[next] === ",") {
        return { offset: next, endOffset: next, category: "duplicate-comma" };
      }

      let previous = i - 1;
      while (previous >= 0 && /\s/.test(text[previous])) previous--;
      const hasValueBeforeComma =
        previous >= 0 && !",:[{".includes(text[previous]);
      if (
        char === "," &&
        hasValueBeforeComma &&
        (text[next] === "}" || text[next] === "]")
      ) {
        return { offset: i, endOffset: next, category: "trailing-comma" };
      }
    }

    if (char === "}" || char === "]") {
      if (closers.pop() !== char) {
        return { offset: i, endOffset: i, category: "mismatched-closer" };
      }
    }
  }

  return undefined;
}

function parseErrorLocation(
  text: string,
  message: string,
): DiagnosticLocation {
  const parserCategory = classifyParserError(message);
  const syntaxError = findCommonSyntaxError(text);
  let category = parserCategory;

  const positionMatch = message.match(/position\s+(\d+)/i);
  if (positionMatch) {
    const offset = Number(positionMatch[1]);
    if (Number.isInteger(offset) && offset >= 0 && offset <= text.length) {
      if (
        syntaxError &&
        (parserCategory === "unknown" ||
          (parserCategory === "unquoted-property" &&
            syntaxError.category === "trailing-comma" &&
            offset >= syntaxError.offset &&
            offset <= syntaxError.endOffset))
      ) {
        category = syntaxError.category;
      }
      return {
        location: { ...offsetToLineCol(text, offset), offset },
        source: "parser-offset",
        category,
      };
    }
  }

  const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    const line = Number(lineColMatch[1]);
    const column = Number(lineColMatch[2]);
    if (Number.isInteger(line) && line >= 1 && Number.isInteger(column) && column >= 1) {
      const offset = lineColToOffset(text, line, column);
      const converted = offsetToLineCol(text, offset);
      if (converted.line === line && converted.column === column) {
        if (
          syntaxError &&
          (parserCategory === "unknown" ||
            (parserCategory === "unquoted-property" &&
              syntaxError.category === "trailing-comma" &&
              offset >= syntaxError.offset &&
              offset <= syntaxError.endOffset))
        ) {
          category = syntaxError.category;
        }
        return {
          location: { line, column, offset },
          source: "parser-line-column",
          category,
        };
      }
    }
  }

  if (syntaxError) {
    if (parserCategory === "unknown") {
      category = syntaxError.category;
    }
    return {
      location: {
        ...offsetToLineCol(text, syntaxError.offset),
        offset: syntaxError.offset,
      },
      source: "fallback-detected",
      category,
    };
  }

  const offset = text.length;
  return {
    location: { ...offsetToLineCol(text, offset), offset },
    source: "eof-fallback",
    category,
  };
}

function getStructuralStats(value: unknown): Pick<
  JsonStats,
  | 'keys'
  | 'maxDepth'
  | 'totalValues'
  | 'objectCount'
  | 'arrayCount'
  | 'stringCount'
  | 'numberCount'
  | 'booleanCount'
  | 'nullCount'
  | 'maxArrayLength'
  | 'maxObjectSize'
  | 'emptyContainers'
> {
  let keys = 0;
  let maxDepth = 0;
  let totalValues = 0;
  let objectCount = 0;
  let arrayCount = 0;
  let stringCount = 0;
  let numberCount = 0;
  let booleanCount = 0;
  let nullCount = 0;
  let maxArrayLength = 0;
  let maxObjectSize = 0;
  let emptyContainers = 0;
  const stack: Array<{ value: unknown; depth: number }> = [{ value, depth: 0 }];
  while (stack.length > 0) {
    const current = stack.pop()!;
    maxDepth = Math.max(maxDepth, current.depth);
    totalValues++;

    if (current.value === null) {
      nullCount++;
      continue;
    }
    if (typeof current.value === 'string') {
      stringCount++;
      continue;
    }
    if (typeof current.value === 'number') {
      numberCount++;
      continue;
    }
    if (typeof current.value === 'boolean') {
      booleanCount++;
      continue;
    }
    if (typeof current.value !== 'object') continue;

    if (Array.isArray(current.value)) {
      arrayCount++;
      maxArrayLength = Math.max(maxArrayLength, current.value.length);
      if (current.value.length === 0) emptyContainers++;
      for (let i = current.value.length - 1; i >= 0; i--) {
        stack.push({ value: current.value[i], depth: current.depth + 1 });
      }
      continue;
    }
    const entries = Object.entries(current.value as Record<string, unknown>);
    objectCount++;
    keys += entries.length;
    maxObjectSize = Math.max(maxObjectSize, entries.length);
    if (entries.length === 0) emptyContainers++;
    for (let i = entries.length - 1; i >= 0; i--) {
      stack.push({ value: entries[i][1], depth: current.depth + 1 });
    }
  }
  return {
    keys,
    maxDepth,
    totalValues,
    objectCount,
    arrayCount,
    stringCount,
    numberCount,
    booleanCount,
    nullCount,
    maxArrayLength,
    maxObjectSize,
    emptyContainers,
  };
}

function getRootType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return `array (${value.length} items)`;
  if (typeof value === "object")
    return `object (${Object.keys(value).length} keys)`;
  return typeof value;
}

function compareUtf16(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

export function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort(
      compareUtf16,
    )) {
      sorted[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

function getParserTokenDetail(message: string): string | undefined {
  const quotedToken = message.match(/unexpected token\s+(['"])(.*?)\1/i);
  if (quotedToken) return ` Parser detail: unexpected token ${JSON.stringify(quotedToken[2])}.`;

  const bareToken = message.match(
    /unexpected token\s+(.+?)(?:\s+in JSON|\s+at position|$)/i,
  );
  if (!bareToken) return undefined;
  const token = bareToken[1].trim().replace(/[.,;]$/, "");
  return token ? ` Parser detail: unexpected token ${JSON.stringify(token)}.` : undefined;
}

function errorDetail(
  input: string,
  parserMessage: string,
  diagnostic: DiagnosticLocation,
): JsonErrorDetail {
  let message = getNormalizedMessage(diagnostic.category);
  message += getParserTokenDetail(parserMessage) ?? "";
  if (diagnostic.source === "eof-fallback") {
    message += " Exact location unavailable; line and column show end of input.";
  }

  return {
    message,
    ...diagnostic.location,
    hint: inferHint(diagnostic.category),
    snippet: buildSnippet(
      input,
      diagnostic.location.line,
      diagnostic.location.column,
    ),
  };
}

function controlledFailure(input: string, message: string): JsonErrorDetail {
  const location = { line: 1, column: 1, offset: 0 };
  return {
    message,
    ...location,
    hint: "The JSON could not be processed safely. Try simplifying the input.",
    snippet: buildSnippet(input, 1, 1),
  };
}

type AnalyzedJson =
  | { valid: true; value: unknown; minified: string; stats: JsonStats }
  | { valid: false; error: JsonErrorDetail };

function analyzeJson(input: string): AnalyzedJson {
  if (!input.trim()) {
    return {
      valid: false,
      error: {
        message: "Input is empty.",
        line: 1,
        column: 1,
        offset: 0,
        hint: "Paste or upload a JSON document to validate.",
        snippet: "",
      },
    };
  }

  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid JSON";
    return {
      valid: false,
      error: errorDetail(input, message, parseErrorLocation(input, message)),
    };
  }

  try {
    const minified = JSON.stringify(value);
    if (typeof minified !== "string")
      throw new Error("JSON serialization did not produce output.");
    const rawBytes = new TextEncoder().encode(input).length;
    const minifiedBytes = new TextEncoder().encode(minified).length;
    const savingsPercent =
      rawBytes > 0
        ? Math.max(0, Math.round(((rawBytes - minifiedBytes) / rawBytes) * 100))
        : 0;
    const structuralStats = getStructuralStats(value);
    return {
      valid: true,
      value,
      minified,
      stats: {
        rawBytes,
        minifiedBytes,
        savingsPercent,
        rootType: getRootType(value),
        ...structuralStats,
      },
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? `Unable to process JSON safely: ${err.message}`
        : "Unable to process JSON safely.";
    return { valid: false, error: controlledFailure(input, message) };
  }
}

export function validateJson(input: string): ValidationResult {
  const result = analyzeJson(input);
  if (!result.valid) return result;
  return { valid: true, value: result.value, stats: result.stats };
}

export function formatJson(
  input: string,
  options: FormatOptions = { indent: 2, sortKeys: false },
):
  | { ok: true; output: string; stats: JsonStats }
  | { ok: false; error: JsonErrorDetail } {
  const result = validateJson(input);
  if (!result.valid) return { ok: false, error: result.error };
  try {
    const target = options.sortKeys
      ? sortObjectKeys(result.value)
      : result.value;
    const indentValue = options.indent === "tab" ? "\t" : options.indent;
    const output = JSON.stringify(target, null, indentValue);
    if (typeof output !== "string")
      throw new Error("JSON serialization did not produce output.");
    return { ok: true, output, stats: result.stats };
  } catch (err) {
    const message =
      err instanceof Error
        ? `Unable to format JSON safely: ${err.message}`
        : "Unable to format JSON safely.";
    return { ok: false, error: controlledFailure(input, message) };
  }
}

export function minifyJson(
  input: string,
):
  | { ok: true; output: string; stats: JsonStats }
  | { ok: false; error: JsonErrorDetail } {
  const result = analyzeJson(input);
  if (!result.valid) return { ok: false, error: result.error };
  return { ok: true, output: result.minified, stats: result.stats };
}
