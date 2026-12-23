import { FileJson, ShieldCheck } from "lucide-react";
export function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <FileJson className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              JSON Doctor
            </h1>
            <p className="text-xs text-slate-400">
              Format, validate, minify, and diagnose broken JSON with line &amp;
              column errors
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
          <ShieldCheck className="w-4 h-4" />
          <span>100% Local · Nothing leaves your browser</span>
        </div>
      </div>
    </header>
  );
}
