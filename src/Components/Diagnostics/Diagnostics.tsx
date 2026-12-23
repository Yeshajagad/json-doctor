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
        <div className="w-full flex flex-col gap-3 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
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
    <section
      aria-label="JSON error diagnostics"
      aria-live="polite"
      className="overflow-hidden rounded-xl border border-rose-800/60 bg-slate-900 shadow-lg shadow-black/10"
      role="alert"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-900/50 bg-rose-950/40 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-400/20">
            <AlertTriangle aria-hidden="true" className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-rose-100">
              JSON needs attention
            </h2>
            <p className="mt-0.5 break-words text-xs text-rose-300/80">
              {validation.error.message}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-800/60 bg-slate-950/60 px-2.5 py-1.5 font-mono text-xs text-rose-200">
          <span className="text-rose-400">Ln</span>
          <strong>{validation.error.line}</strong>
          <span className="mx-0.5 text-rose-700">:</span>
          <span className="text-rose-400">Col</span>
          <strong>{validation.error.column}</strong>
        </div>
      </div>

      <div className="grid gap-3 p-4 md:grid-cols-[minmax(0,1.4fr)_minmax(220px,1fr)]">
        {validation.error.snippet ? (
          <div className="min-w-0 overflow-hidden rounded-lg border border-slate-700/80 bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
              <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Error location
              </span>
              <span className="text-[11px] text-slate-500">
                Line {validation.error.line}
              </span>
            </div>
            <pre className="max-h-40 overflow-auto p-3 font-mono text-xs leading-5 text-rose-100">
              <code>{validation.error.snippet}</code>
            </pre>
          </div>
        ) : null}

        <div className="flex flex-col justify-center rounded-lg border border-amber-800/40 bg-amber-950/20 p-3.5">
          <div className="mb-1.5 flex items-center gap-2">
            <Info
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-amber-300"
            />
            <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-200">
              Suggested fix
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-amber-100/90">
            {validation.error.hint}
          </p>
        </div>
      </div>
    </section>
  );
}
