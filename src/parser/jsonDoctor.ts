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
  indent: 2 | 4 | 'tab';
  sortKeys?: boolean;
}

interface Location {
  line: number;
  column: number;
  offset: number;
}

function offsetToLineCol(text: string, offset: number): { line: number; column: number } {
  const safeOffset = Math.max(0, Math.min(Math.trunc(offset), text.length));
  let line = 1;
  let column = 1;
  for (let i = 0; i < safeOffset; i++) {
    if (text[i] === '\r') {
      if (text[i + 1] === '\n' && i + 1 < safeOffset) i++;
      line++;
      column = 1;
    } else if (text[i] === '\n') {
      line++;
      column = 1;
    } else {
      column++;
    }
  }
  return { line, column };
}

function lineColToOffset(text: string, targetLine: number, targetColumn: number): number {
  const line = Math.max(1, Math.trunc(targetLine));
  const column = Math.max(1, Math.trunc(targetColumn));
  let currentLine = 1;
  let currentColumn = 1;
  for (let i = 0; i < text.length; i++) {
    if (currentLine === line && currentColumn === column) return i;
    if (text[i] === '\r') {
      if (text[i + 1] === '\n') i++;
      currentLine++;
      currentColumn = 1;
    } else if (text[i] === '\n') {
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
  const out: string[] = [];
  for (let i = start; i <= end; i++) {
    out.push(`${String(i + 1).padStart(4, ' ')} | ${lines[i]}`);
    if (i + 1 === line) out.push(`     | ${' '.repeat(Math.max(0, column - 1))}^`);
  }
  return out.join('\n');
}

function inferHint(text: string, offset: number, rawMessage: string): string {
  const char = text[offset] ?? '';
  const before = text.slice(Math.max(0, offset - 40), offset).trimEnd();
  const message = rawMessage.toLowerCase();
  if (char === "'" || before.endsWith("'")) {
    return 'JSON requires double quotes (\") for strings and keys, not single quotes (\').';
  }
  if ((char === '}' || char === ']') && before.endsWith(',')) {
    return 'Trailing comma detected before a closing brace or bracket. Remove the extra comma.';
  }
  if (/property name|quoted property|double-quoted property|expected.*string/.test(message) || /^[a-zA-Z_$]/.test(char)) {
    return 'Object property names must be wrapped in double quotes (e.g., "key": value).';
  }
  if (/unexpected end|end of json|unterminated/.test(message) || offset >= text.length) {
    return 'The JSON ended unexpectedly. Check for a missing value, quote, brace "}", or bracket "]".';
  }
  if (before && !/[,\[{:]$/.test(before)) {
    return 'You may be missing a comma between properties or array elements.';
  }
  return 'Check the JSON syntax around the highlighted line and column.';
}

function parseErrorLocation(text: string, message: string): Location {
  const lineColumn = message.match(/\bline\s+(\d+)\s*(?:,\s*)?column\s+(\d+)/i);
  if (lineColumn) {
    const line = Number(lineColumn[1]);
    const column = Number(lineColumn[2]);
    const offset = lineColToOffset(text, line, column);
    return { line, column, offset };
  }
  const position = message.match(/\bposition\s+(\d+)/i) ?? message.match(/\b(?:at|offset)\s+(\d+)\b/i);
  if (position) {
    const offset = Math.max(0, Math.min(Number(position[1]), text.length));
    return { ...offsetToLineCol(text, offset), offset };
  }
  const offset = text.length;
  return { ...offsetToLineCol(text, offset), offset };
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
  if (value === null) return 'null';
  if (Array.isArray(value)) return `array (${value.length} items)`;
  if (typeof value === 'object') return `object (${Object.keys(value).length} keys)`;
  return typeof value;
}

function compareUtf16(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

export function sortObjectKeys(value: unknown): unknown {
  if (value === null || typeof value !== 'object') return value;

  const root: { value: unknown } = { value: Array.isArray(value) ? [] : Object.create(null) };
  const stack: Array<{ source: unknown; target: unknown }> = [{ source: value, target: root.value }];
  while (stack.length > 0) {
    const { source, target } = stack.pop()!;
    if (Array.isArray(source)) {
      const targetArray = target as unknown[];
      for (let i = 0; i < source.length; i++) {
        const child = source[i];
        if (child !== null && typeof child === 'object') {
          const destination: unknown = Array.isArray(child) ? [] : Object.create(null);
          targetArray[i] = destination;
          stack.push({ source: child, target: destination });
        } else {
          targetArray[i] = child;
        }
      }
      continue;
    }

    const sourceObject = source as Record<string, unknown>;
    const targetObject = target as Record<string, unknown>;
    for (const key of Object.keys(sourceObject).sort(compareUtf16)) {
      const child = sourceObject[key];
      if (child !== null && typeof child === 'object') {
        const destination: unknown = Array.isArray(child) ? [] : Object.create(null);
        Object.defineProperty(targetObject, key, {
          value: destination,
          enumerable: true,
          configurable: true,
          writable: true,
        });
        stack.push({ source: child, target: destination });
      } else {
        Object.defineProperty(targetObject, key, {
          value: child,
          enumerable: true,
          configurable: true,
          writable: true,
        });
      }
    }
  }
  return root.value;
}

function errorDetail(input: string, message: string, location: Location): JsonErrorDetail {
  return {
    message,
    ...location,
    hint: inferHint(input, location.offset, message),
    snippet: buildSnippet(input, location.line, location.column),
  };
}

function controlledFailure(input: string, message: string): JsonErrorDetail {
  const location = { line: 1, column: 1, offset: 0 };
  return { message, ...location, hint: 'The JSON could not be processed safely. Try simplifying the input.', snippet: buildSnippet(input, 1, 1) };
}

export function validateJson(input: string): ValidationResult {
  if (!input.trim()) {
    return {
      valid: false,
      error: { message: 'Input is empty.', line: 1, column: 1, offset: 0, hint: 'Paste or upload a JSON document to validate.', snippet: '' },
    };
  }

  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON';
    return { valid: false, error: errorDetail(input, message, parseErrorLocation(input, message)) };
  }

  try {
    const minified = JSON.stringify(value);
    if (typeof minified !== 'string') throw new Error('JSON serialization did not produce output.');
    const rawBytes = new TextEncoder().encode(input).length;
    const minifiedBytes = new TextEncoder().encode(minified).length;
    const savingsPercent = rawBytes > 0 ? Math.max(0, Math.round(((rawBytes - minifiedBytes) / rawBytes) * 100)) : 0;
    const structuralStats = getStructuralStats(value);
    return {
      valid: true,
      value,
      stats: { rawBytes, minifiedBytes, savingsPercent, rootType: getRootType(value), ...structuralStats },
    };
  } catch (err) {
    const message = err instanceof Error ? `Unable to process JSON safely: ${err.message}` : 'Unable to process JSON safely.';
    return { valid: false, error: controlledFailure(input, message) };
  }
}

export function formatJson(input: string, options: FormatOptions = { indent: 2, sortKeys: false }): { ok: true; output: string; stats: JsonStats } | { ok: false; error: JsonErrorDetail } {
  const result = validateJson(input);
  if (!result.valid) return { ok: false, error: result.error };
  try {
    const target = options.sortKeys ? sortObjectKeys(result.value) : result.value;
    const indentValue = options.indent === 'tab' ? '\t' : options.indent;
    const output = JSON.stringify(target, null, indentValue);
    if (typeof output !== 'string') throw new Error('JSON serialization did not produce output.');
    return { ok: true, output, stats: result.stats };
  } catch (err) {
    const message = err instanceof Error ? `Unable to format JSON safely: ${err.message}` : 'Unable to format JSON safely.';
    return { ok: false, error: controlledFailure(input, message) };
  }
}

export function minifyJson(input: string): { ok: true; output: string; stats: JsonStats } | { ok: false; error: JsonErrorDetail } {
  const result = validateJson(input);
  if (!result.valid) return { ok: false, error: result.error };
  try {
    const output = JSON.stringify(result.value);
    if (typeof output !== 'string') throw new Error('JSON serialization did not produce output.');
    return { ok: true, output, stats: result.stats };
  } catch (err) {
    const message = err instanceof Error ? `Unable to minify JSON safely: ${err.message}` : 'Unable to minify JSON safely.';
    return { ok: false, error: controlledFailure(input, message) };
  }
}
