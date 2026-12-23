import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  Copy,
  Download,
  Minimize2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type { FormatOptions } from "../../parser/jsonDoctor";

interface ToolbarProps {
  indent: FormatOptions["indent"];
  sortKeys: boolean;
  copied: boolean;
  onFormat: () => void;
  onMinify: () => void;
  onIndentChange: (indent: FormatOptions["indent"]) => void;
  onSortKeysChange: (sortKeys: boolean) => void;
  onLoadSample: (sample: string) => void;
  onFileUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onCopy: () => void;
  onDownload: () => void;
  onClear: () => void;
  validSample: string;
  brokenSample: string;
}

export function Toolbar({
  indent,
  sortKeys,
  copied,
  onFormat,
  onMinify,
  onIndentChange,
  onSortKeysChange,
  onLoadSample,
  onFileUpload,
  onCopy,
  onDownload,
  onClear,
  validSample,
  brokenSample,
}: ToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files[0];
    if (!file || !fileInputRef.current) return;

    setFileName(file.name);
    const transfer = new DataTransfer();
    transfer.items.add(file);
    fileInputRef.current.files = transfer.files;
    onFileUpload({
      target: fileInputRef.current,
      currentTarget: fileInputRef.current,
    } as ChangeEvent<HTMLInputElement>);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setFileName(file.name);
    onFileUpload(event);
  };

  const clearAll = () => {
    setFileName("");
    onClear();
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-xl p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onFormat}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Format
        </button>
        <button
          type="button"
          onClick={onMinify}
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
            onChange={(event) => {
              const value = event.target.value;
              onIndentChange(
                value === "tab" ? "tab" : (Number(value) as 2 | 4),
              );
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
              onChange={(event) => onSortKeysChange(event.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-emerald-500"
            />
            Sort keys
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setFileName("");
            onLoadSample(validSample);
          }}
          className="px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
        >
          Valid Sample
        </button>
        <button
          type="button"
          onClick={() => {
            setFileName("");
            onLoadSample(brokenSample);
          }}
          className="px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 transition cursor-pointer"
        >
          Broken Sample
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json,text/plain"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload JSON file"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`inline-flex max-w-[210px] items-center gap-2 px-3.5 py-2 rounded-lg border transition cursor-pointer ${
            dragging
              ? "border-emerald-500 bg-emerald-600/10"
              : "border-slate-700 bg-slate-800 hover:bg-slate-700"
          }`}
          title="Choose or drop a JSON file"
        >
          <Upload className="w-4 h-4 shrink-0 text-emerald-400" />
          <span className="truncate text-xs text-slate-200">
            {fileName || "Choose or drop JSON"}
          </span>
        </button>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </button>
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs bg-slate-800 hover:bg-rose-900/50 text-slate-300 hover:text-rose-200 transition cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear
        </button>
      </div>
    </div>
  );
}
