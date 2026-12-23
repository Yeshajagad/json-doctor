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
    output.push(`${String(i + 1).padStart(4, " ")} | ${lines[i]}`);
    if (i + 1 === line) {
      output.push(`     | ${" ".repeat(Math.max(0, column - 1))}^`);
    }
  }

  return output.join("\n");
}

function inferHint(text: string, offset: number, rawMessage: string): string {
  const char = text[offset] ?? "";
  const before = text.slice(Math.max(0, offset - 40), offset).trimEnd();
  const nextNonWhitespace = text.slice(offset + 1).match(/\S/)?.[0] ?? "";
  const message = rawMessage.toLowerCase();

  if (char === "'" || before.endsWith("'")) {
    return "JSON requires double quotes (\") for strings and keys, not single quotes (').";
  }
  if (
    (char === "," &&
      (nextNonWhitespace === "}" || nextNonWhitespace === "]")) ||
    ((char === "}" || char === "]") && before.endsWith(","))
  ) {
    return "Trailing comma detected before a closing brace or bracket. Remove the extra comma.";
  }
  if (char === ",") {
    return "Unexpected comma. Check for a duplicate comma or a missing value.";
  }
  if (
    /property name|quoted property|double-quoted property|expected.*string/.test(
      message,
    ) ||
    /^[a-zA-Z_$]/.test(char)
  ) {
    return 'Object property names must be wrapped in double quotes (e.g., "key": value).';
  }
  if (
    /unexpected end|end of json|unterminated/.test(message) ||
    offset >= text.length
  ) {
    return 'The JSON ended unexpectedly. Check for a missing closing brace "}" or bracket "]".';
  }
  if (
    before.length > 0 &&
    !before.endsWith(",") &&
    !before.endsWith("{") &&
    !before.endsWith("[") &&
    !before.endsWith(":")
  ) {
    return 'You may be missing a comma "," between properties or array elements.';
  }
  return "Check the syntax around the highlighted line and column.";
}

function findCommonSyntaxError(text: string): number | undefined {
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

      if (char === "," && (text[next] === "}" || text[next] === "]")) {
        return i;
      }
      if (char === "," && text[next] === ",") {
        return next;
      }
    }

    if (char === "}" || char === "]") {
      if (closers.pop() !== char) return i;
    }
  }

  return undefined;
}

function parseErrorLocation(
  text: string,
  message: string,
): { line: number; column: number; offset: number } {
  const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    const line = Number(lineColMatch[1]);
    const column = Number(lineColMatch[2]);
    return { line, column, offset: lineColToOffset(text, line, column) };
  }
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) {
    const offset = Number(posMatch[1]);
    const { line, column } = offsetToLineCol(text, offset);
    return { line, column, offset };
  }
  const anomalyOffset = findCommonSyntaxError(text);
  if (anomalyOffset !== undefined) {
    const { line, column } = offsetToLineCol(text, anomalyOffset);
    return { line, column, offset: anomalyOffset };
  }
  // Fallback when the parser message and lightweight scan cannot locate the error.
  const offset = text.length;
  return { ...offsetToLineCol(text, offset), offset };
}

<<<<<<< HEAD
function countKeysAndDepth(
  value: unknown,
  depth = 0,
): { keys: number; maxDepth: number } {
  if (value === null || typeof value !== "object") {
    return { keys: 0, maxDepth: depth };
  }
  if (Array.isArray(value)) {
    let keys = 0;
    let maxDepth = depth;
    for (const item of value) {
      const sub = countKeysAndDepth(item, depth + 1);
      keys += sub.keys;
      if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
    }
    return { keys, maxDepth };
  }
  const entries = Object.entries(value as Record<string, unknown>);
  let keys = entries.length;
  let maxDepth = depth;
  for (const [, v] of entries) {
    const sub = countKeysAndDepth(v, depth + 1);
    if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
  }

  return { keys, maxDepth };
=======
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
>>>>>>> 1561ef6ea1da75a325029fb840ebfdff23a16628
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

function errorDetail(
  input: string,
  message: string,
  location: Location,
): JsonErrorDetail {
  return {
    message,
    ...location,
    hint: inferHint(input, location.offset, message),
    snippet: buildSnippet(input, location.line, location.column),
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
<<<<<<< HEAD
    const savingsPercent =
      rawBytes > 0
        ? Math.max(0, Math.round(((rawBytes - minifiedBytes) / rawBytes) * 100))
        : 0;
    const { keys, maxDepth } = countKeysAndDepth(value);
    return {
      valid: true,
      value,
<<<<<<< HEAD
      stats: {
        rawBytes,
        minifiedBytes,
        savingsPercent,
        keys,
        maxDepth,
        rootType: getRootType(value),
      },
=======
      minified,
      stats: { rawBytes, minifiedBytes, savingsPercent, keys, maxDepth, rootType: getRootType(value) },
>>>>>>> 05bdc4352e26891081208d46fd60b83911d6b28b
=======
    const savingsPercent = rawBytes > 0 ? Math.max(0, Math.round(((rawBytes - minifiedBytes) / rawBytes) * 100)) : 0;
    const structuralStats = getStructuralStats(value);
    return {
      valid: true,
      value,
      stats: { rawBytes, minifiedBytes, savingsPercent, rootType: getRootType(value), ...structuralStats },
>>>>>>> 1561ef6ea1da75a325029fb840ebfdff23a16628
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? `Unable to process JSON safely: ${err.message}`
        : "Unable to process JSON safely.";
    return { valid: false, error: controlledFailure(input, message) };
  }
}

<<<<<<< HEAD
export function formatJson(
  input: string,
  options: FormatOptions = { indent: 2, sortKeys: false },
):
  | { ok: true; output: string; stats: JsonStats }
  | { ok: false; error: JsonErrorDetail } {
=======
export function validateJson(input: string): ValidationResult {
  const result = analyzeJson(input);
  if (!result.valid) return result;
  return { valid: true, value: result.value, stats: result.stats };
}

export function formatJson(input: string, options: FormatOptions = { indent: 2, sortKeys: false }): { ok: true; output: string; stats: JsonStats } | { ok: false; error: JsonErrorDetail } {
>>>>>>> 05bdc4352e26891081208d46fd60b83911d6b28b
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

<<<<<<< HEAD
export function minifyJson(
  input: string,
):
  | { ok: true; output: string; stats: JsonStats }
  | { ok: false; error: JsonErrorDetail } {
  const result = validateJson(input);
  if (!result.valid) return { ok: false, error: result.error };
  try {
    const output = JSON.stringify(result.value);
    if (typeof output !== "string")
      throw new Error("JSON serialization did not produce output.");
    return { ok: true, output, stats: result.stats };
  } catch (err) {
    const message =
      err instanceof Error
        ? `Unable to minify JSON safely: ${err.message}`
        : "Unable to minify JSON safely.";
    return { ok: false, error: controlledFailure(input, message) };
  }
=======
export function minifyJson(input: string): { ok: true; output: string; stats: JsonStats } | { ok: false; error: JsonErrorDetail } {
  const result = analyzeJson(input);
  if (!result.valid) return { ok: false, error: result.error };
  return { ok: true, output: result.minified, stats: result.stats };
>>>>>>> 05bdc4352e26891081208d46fd60b83911d6b28b
}
