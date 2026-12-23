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
        <Diagnostics validation={validation} />

        {/* Editors */}
        <JsonEditors input={input} output={output} onInputChange={setInput} />
      </main>
    </div>
  );
}

export default App;
