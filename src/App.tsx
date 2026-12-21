import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  Minimize2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { formatJson, minifyJson, validateJson, type FormatOptions } from './parser/jsonDoctor';

const VALID_SAMPLE = `{
  "service": "ghanex-api",
  "version": "1.2.0",
  "active": true,
  "endpoints": [
    { "method": "GET", "path": "/health", "auth": false },
    { "method": "POST", "path": "/v1/invoices", "auth": true }
  ],
  "limits": {
    "requestsPerMinute": 120,
    "maxPayloadKb": 512
  }
}`;

const BROKEN_SAMPLE = `{
  "service": "ghanex-api",
  "version": "1.2.0",
  "endpoints": [
    { "method": "GET", "path": "/health" },
  ]
}`;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function App() {
  const [input, setInput] = useState<string>(VALID_SAMPLE);
  const [output, setOutput] = useState<string>('');
  const [indent, setIndent] = useState<FormatOptions['indent']>(2);
  const [sortKeys, setSortKeys] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validation = useMemo(() => validateJson(input), [input]);

  const handleFormat = () => {
    const res = formatJson(input, { indent, sortKeys });
    if (res.ok) {
      setOutput(res.output);
    } else {
      setOutput('');
    }
  };

  const handleMinify = () => {
    const res = minifyJson(input);
    if (res.ok) {
      setOutput(res.output);
    } else {
      setOutput('');
    }
  };

  const handleCopy = async () => {
    const textToCopy = output || (validation.valid ? input : '');
    if (!textToCopy) return;
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const content = output || input;
    if (!content.trim()) return;
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setInput(reader.result);
        setOutput('');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <FileJson className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">JSON Doctor</h1>
              <p className="text-xs text-slate-400">
                Format, validate, minify, and diagnose broken JSON with line &amp; column errors
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            <span>100% Local · Nothing leaves your browser</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 py-5 flex-1 flex flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleFormat}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Format
            </button>
            <button
              onClick={handleMinify}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium border border-slate-700 transition cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
              Minify
            </button>

            <div className="flex items-center gap-2 ml-1 pl-3 border-l border-slate-800">
              <label htmlFor="indent-select" className="text-xs text-slate-400">
                Indent:
              </label>
              <select
                id="indent-select"
                value={String(indent)}
                onChange={(e) => {
                  const v = e.target.value;
                  setIndent(v === 'tab' ? 'tab' : (Number(v) as 2 | 4));
                }}
                className="bg-slate-950 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-slate-200"
              >
                <option value="2">2 spaces</option>
                <option value="4">4 spaces</option>
                <option value="tab">Tab</option>
              </select>

              <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer select-none ml-2">
                <input
                  type="checkbox"
                  checked={sortKeys}
                  onChange={(e) => setSortKeys(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-emerald-500"
                />
                Sort keys
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setInput(VALID_SAMPLE);
                setOutput('');
              }}
              className="px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
            >
              Valid Sample
            </button>
            <button
              onClick={() => {
                setInput(BROKEN_SAMPLE);
                setOutput('');
              }}
              className="px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 transition cursor-pointer"
            >
              Broken Sample
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json,text/plain"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload
            </button>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
            <button
              onClick={() => {
                setInput('');
                setOutput('');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-rose-900/50 text-slate-300 hover:text-rose-200 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        </div>

        {/* Status / Diagnostics Banner */}
        {validation.valid ? (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl px-4 py-3 text-sm">
            <div className="flex items-center gap-2 text-emerald-300 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Valid JSON</span>
              <span className="text-xs text-emerald-400/80 font-normal">
                · {validation.stats.rootType}
              </span>
            </div>
            <div className="w-full flex flex-col gap-3 text-xs text-slate-300">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span>Raw: <strong>{formatBytes(validation.stats.rawBytes)}</strong></span>
                <span>Minified: <strong>{formatBytes(validation.stats.minifiedBytes)}</strong></span>
                <span>Savings: <strong>{validation.stats.savingsPercent}%</strong></span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-2">
                <span>Keys: <strong>{validation.stats.keys}</strong></span>
                <span>Depth: <strong>{validation.stats.maxDepth}</strong></span>
                <span>Values: <strong>{validation.stats.totalValues}</strong></span>
                <span>Objects: <strong>{validation.stats.objectCount}</strong></span>
                <span>Arrays: <strong>{validation.stats.arrayCount}</strong></span>
                <span>Strings: <strong>{validation.stats.stringCount}</strong></span>
                <span>Numbers: <strong>{validation.stats.numberCount}</strong></span>
                <span>Booleans: <strong>{validation.stats.booleanCount}</strong></span>
                <span>Nulls: <strong>{validation.stats.nullCount}</strong></span>
                <span>Max array length: <strong>{validation.stats.maxArrayLength}</strong></span>
                <span>Max object size: <strong>{validation.stats.maxObjectSize}</strong></span>
                <span>Empty containers: <strong>{validation.stats.emptyContainers}</strong></span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-4 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-rose-300 font-medium text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Syntax Error at Line {validation.error.line}, Column {validation.error.column}
              </span>
              <span className="text-xs text-rose-400/90 font-normal">
                ({validation.error.message})
              </span>
            </div>
            <p className="text-xs text-amber-200/90">
              Hint: {validation.error.hint}
            </p>
            {validation.error.snippet && (
              <pre className="mt-1 bg-slate-950/90 border border-rose-900/50 rounded-lg p-3 text-xs font-mono text-rose-200 overflow-x-auto">
                {validation.error.snippet}
              </pre>
            )}
          </div>
        )}

        {/* Editors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-[420px]">
          <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium text-slate-300">Input JSON</span>
              <span>{input.split('\n').length} lines</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder="Paste your JSON here..."
              className="flex-1 w-full p-3.5 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed resize-none focus:outline-none"
            />
          </div>

          <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium text-slate-300">Output</span>
              <span>{output ? `${output.split('\n').length} lines` : 'Click Format or Minify'}</span>
            </div>
            <textarea
              value={output}
              readOnly
              spellCheck={false}
              placeholder="Formatted or minified JSON will appear here..."
              className="flex-1 w-full p-3.5 bg-slate-950/70 text-emerald-200 font-mono text-xs leading-relaxed resize-none focus:outline-none"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
