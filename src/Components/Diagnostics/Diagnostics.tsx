import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { ValidationResult } from "../../parser/jsonDoctor";

interface DiagnosticsProps {
  validation: ValidationResult;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function Diagnostics({ validation }: DiagnosticsProps) {
  if (validation.valid) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl px-4 py-3 text-sm">
        <div className="flex items-center gap-2 text-emerald-300 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Valid JSON</span>
          <span className="text-xs text-emerald-400/80 font-normal">
            · {validation.stats.rootType}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <span>
            Raw: <strong>{formatBytes(validation.stats.rawBytes)}</strong>
          </span>
          <span>
            Minified:{" "}
            <strong>{formatBytes(validation.stats.minifiedBytes)}</strong>
          </span>
          <span>
            Savings: <strong>{validation.stats.savingsPercent}%</strong>
          </span>
          <span>
            Keys: <strong>{validation.stats.keys}</strong>
          </span>
          <span>
            Depth: <strong>{validation.stats.maxDepth}</strong>
          </span>
        </div>
      </div>
    );
  }

  if (validation.error.message === "Input is empty.") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-slate-300">
        <Info className="h-4 w-4 shrink-0 text-slate-400" />
        <span>Ready for JSON</span>
        <span className="text-xs text-slate-400">
          Paste or upload a JSON document to validate it.
        </span>
      </div>
    );
  }

  return (
    <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-4 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-rose-300 font-medium text-sm">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          Syntax Error at Line {validation.error.line}, Column{" "}
          {validation.error.column}
        </span>
        <span className="text-xs text-rose-400/90 font-normal">
          ({validation.error.message})
        </span>
      </div>
      <p className="text-xs text-amber-200/90">Hint: {validation.error.hint}</p>
      {validation.error.snippet && (
        <pre className="mt-1 bg-slate-950/90 border border-rose-900/50 rounded-lg p-3 text-xs font-mono text-rose-200 overflow-x-auto">
          {validation.error.snippet}
        </pre>
      )}
    </div>
  );
}
