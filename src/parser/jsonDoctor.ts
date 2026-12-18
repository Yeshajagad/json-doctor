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
}

export type ValidationResult =
  | { valid: true; value: unknown; stats: JsonStats }
  | { valid: false; error: JsonErrorDetail };

export interface FormatOptions {
  indent: 2 | 4 | 'tab';
  sortKeys?: boolean;
}

function offsetToLineCol(text: string, offset: number): { line: number; column: number } {
  const safeOffset = Math.max(0, Math.min(offset, text.length));
  let line = 1;
  let column = 1;
  for (let i = 0; i < safeOffset; i++) {
    if (text[i] === '\n') {
      line++;
      column = 1;
    } else {
      column++;
    }
  }
  return { line, column };
}

function lineColToOffset(text: string, targetLine: number, targetCol: number): number {
  let line = 1;
  let col = 1;
  for (let i = 0; i < text.length; i++) {
    if (line === targetLine && col === targetCol) return i;
    if (text[i] === '\n') {
      line++;
      col = 1;
    } else {
      col++;
    }
  }
  return text.length;
}

function buildSnippet(text: string, line: number, column: number): string {
  const lines = text.split('\n');
  const start = Math.max(0, line - 2);
  const end = Math.min(lines.length - 1, line);
  const out: string[] = [];
  for (let i = start; i <= end; i++) {
    const lineNum = String(i + 1).padStart(4, ' ');
    out.push(`${lineNum} | ${lines[i]}`);
    if (i + 1 === line) {
      const pointer = ' '.repeat(Math.max(0, column - 1)) + '^';
      out.push(`     | ${pointer}`);
    }
  }
  return out.join('\n');
}

function inferHint(text: string, offset: number, rawMessage: string): string {
  const char = text[offset] ?? '';
  const before = text.slice(Math.max(0, offset - 20), offset).trimEnd();
  if (char === "'" || before.endsWith("'")) {
    return 'JSON requires double quotes (") for strings and keys, not single quotes (\').';
  }
  if ((char === '}' || char === ']') && before.endsWith(',')) {
    return 'Trailing comma detected before a closing brace or bracket. Remove the extra comma.';
  }
  if (rawMessage.includes('Expected property name') || /^[a-zA-Z_$]/.test(char)) {
    return 'Object property names must be wrapped in double quotes (e.g., "key": value).';
  }
  if (rawMessage.includes('Unexpected end of JSON')) {
    return 'The JSON ended unexpectedly. Check for a missing closing brace "}" or bracket "]".';
  }
  if (before.length > 0 && !before.endsWith(',') && !before.endsWith('{') && !before.endsWith('[') && !before.endsWith(':')) {
    return 'You may be missing a comma "," between properties or array elements.';
  }
  return 'Check the syntax around the highlighted line and column.';
}

function parseErrorLocation(text: string, message: string): { line: number; column: number; offset: number } {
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
  // Fallback: locate first structural anomaly
  const offset = text.length;
  const { line, column } = offsetToLineCol(text, offset);
  return { line, column, offset };
}

function countKeysAndDepth(value: unknown): { keys: number; maxDepth: number } {
  let keys = 0;
  let maxDepth = 0;
  const pending: Array<{ value: unknown; depth: number }> = [{ value, depth: 0 }];

  while (pending.length > 0) {
    const current = pending.pop()!;
    maxDepth = Math.max(maxDepth, current.depth);
    if (current.value === null || typeof current.value !== 'object') continue;

    if (Array.isArray(current.value)) {
      for (let i = current.value.length - 1; i >= 0; i--) {
        pending.push({ value: current.value[i], depth: current.depth + 1 });
      }
      continue;
    }

    const entries = Object.entries(current.value as Record<string, unknown>);
    keys += entries.length;
    for (let i = entries.length - 1; i >= 0; i--) {
      pending.push({ value: entries[i][1], depth: current.depth + 1 });
    }
  }

  return { keys, maxDepth };
}

function getRootType(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return `array (${value.length} items)`;
  if (typeof value === 'object') return `object (${Object.keys(value).length} keys)`;
  return typeof value;
}

export function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort((a, b) => a.localeCompare(b))) {
      sorted[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

type AnalyzedJson =
  | { valid: true; value: unknown; minified: string; stats: JsonStats }
  | { valid: false; error: JsonErrorDetail };

function analyzeJson(input: string): AnalyzedJson {
  if (!input.trim()) {
    return {
      valid: false,
      error: {
        message: 'Input is empty.',
        line: 1,
        column: 1,
        offset: 0,
        hint: 'Paste or upload a JSON document to validate.',
        snippet: '',
      },
    };
  }

  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON';
    const { line, column, offset } = parseErrorLocation(input, message);
    return {
      valid: false,
      error: {
        message,
        line,
        column,
        offset,
        hint: inferHint(input, offset, message),
        snippet: buildSnippet(input, line, column),
      },
    };
  }

  try {
    const minified = JSON.stringify(value);
    if (typeof minified !== 'string') throw new Error('JSON serialization did not produce output.');
    const rawBytes = new TextEncoder().encode(input).length;
    const minifiedBytes = new TextEncoder().encode(minified).length;
    const savingsPercent = rawBytes > 0 ? Math.max(0, Math.round(((rawBytes - minifiedBytes) / rawBytes) * 100)) : 0;
    const { keys, maxDepth } = countKeysAndDepth(value);
    return {
      valid: true,
      value,
      minified,
      stats: {
        rawBytes,
        minifiedBytes,
        savingsPercent,
        keys,
        maxDepth,
        rootType: getRootType(value),
      },
    };
  } catch (err) {
    const message = err instanceof Error ? `Unable to process JSON safely: ${err.message}` : 'Unable to process JSON safely.';
    const { line, column, offset } = parseErrorLocation(input, message);
    return {
      valid: false,
      error: {
        message,
        line,
        column,
        offset,
        hint: inferHint(input, offset, message),
        snippet: buildSnippet(input, line, column),
      },
    };
  }
}

export function validateJson(input: string): ValidationResult {
  const result = analyzeJson(input);
  if (!result.valid) return result;
  return { valid: true, value: result.value, stats: result.stats };
}

export function formatJson(input: string, options: FormatOptions = { indent: 2, sortKeys: false }): { ok: true; output: string; stats: JsonStats } | { ok: false; error: JsonErrorDetail } {
  const result = validateJson(input);
  if (!result.valid) {
    return { ok: false, error: result.error };
  }
  const target = options.sortKeys ? sortObjectKeys(result.value) : result.value;
  const indentValue = options.indent === 'tab' ? '\t' : options.indent;
  return {
    ok: true,
    output: JSON.stringify(target, null, indentValue),
    stats: result.stats,
  };
}

export function minifyJson(input: string): { ok: true; output: string; stats: JsonStats } | { ok: false; error: JsonErrorDetail } {
  const result = analyzeJson(input);
  if (!result.valid) {
    return { ok: false, error: result.error };
  }
  return {
    ok: true,
    output: result.minified,
    stats: result.stats,
  };
}
