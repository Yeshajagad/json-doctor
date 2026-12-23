import { useMemo, useState, type ChangeEvent } from "react";
import {
  formatJson,
  minifyJson,
  validateJson,
  type FormatOptions,
} from "./parser/jsonDoctor";
import { Header } from "./Components/Header/Header";
import { Toolbar } from "./Components/Toolbar/Toolbar";
import { Diagnostics } from "./Components/Diagnostics/Diagnostics";
import { JsonEditors } from "./Components/JsonEditors/JsonEditors";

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

export function App() {
  const [input, setInput] = useState<string>(VALID_SAMPLE);
  const [output, setOutput] = useState<string>("");
  const [indent, setIndent] = useState<FormatOptions["indent"]>(2);
  const [sortKeys, setSortKeys] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const validation = useMemo(() => validateJson(input), [input]);

  const handleFormat = () => {
    const res = formatJson(input, { indent, sortKeys });
    if (res.ok) {
      setOutput(res.output);
    } else {
      setOutput("");
    }
  };

  const handleMinify = () => {
    const res = minifyJson(input);
    if (res.ok) {
      setOutput(res.output);
    } else {
      setOutput("");
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setInput(reader.result);
        setOutput("");
        setUploadedFileName(file.name);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleCopy = async () => {
    const textToCopy = output || (validation.valid ? input : "");
    if (!textToCopy) return;
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const content = output || input;
    if (!content.trim()) return;
    const blob = new Blob([content], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const baseName = uploadedFileName.replace(/\.json$/i, "") || "formatted";
    a.href = url;
    a.download = `${baseName}${output ? "-formatted" : ""}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="max-w-7xl w-full mx-auto px-4 py-5 flex-1 flex flex-col gap-4">
        {/* Toolbar */}
        <Toolbar
          indent={indent}
          sortKeys={sortKeys}
          copied={copied}
          onFormat={handleFormat}
          onMinify={handleMinify}
          onIndentChange={setIndent}
          onSortKeysChange={setSortKeys}
          onLoadSample={(sample) => {
            setUploadedFileName("");
            setInput(sample);
            setOutput("");
          }}
          onFileUpload={handleFileUpload}
          onCopy={handleCopy}
          onDownload={handleDownload}
          onClear={() => {
            setUploadedFileName("");
            setInput("");
            setOutput("");
          }}
          validSample={VALID_SAMPLE}
          brokenSample={BROKEN_SAMPLE}
        />

        {/* Status / Diagnostics Banner */}
<<<<<<< HEAD
        <Diagnostics validation={validation} />
=======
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
>>>>>>> 1561ef6ea1da75a325029fb840ebfdff23a16628

        {/* Editors */}
        <JsonEditors input={input} output={output} onInputChange={setInput} />
      </main>
    </div>
  );
}

export default App;
