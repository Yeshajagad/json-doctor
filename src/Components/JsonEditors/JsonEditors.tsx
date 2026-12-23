interface JsonEditorsProps {
  input: string;
  output: string;
  onInputChange: (input: string) => void;
}

export function JsonEditors({
  input,
  output,
  onInputChange,
}: JsonEditorsProps) {
  const inputLineCount = input.split("\n").length;
  const outputLineCount = output ? output.split("\n").length : 0;

  return (
    <section
      aria-label="JSON editors"
      className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-[420px]"
    >
      <div className="flex flex-col min-h-[320px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <label htmlFor="json-input" className="font-medium text-slate-300">
            Input JSON
          </label>
          <span>{inputLineCount} lines</span>
        </div>
        <textarea
          id="json-input"
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          spellCheck={false}
          placeholder="Paste your JSON here..."
          aria-label="Input JSON"
          className="flex-1 w-full min-h-[280px] p-3.5 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500/60 overflow-auto whitespace-pre"
        />
      </div>

      <div className="flex flex-col min-h-[320px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <label htmlFor="json-output" className="font-medium text-slate-300">
            Output
          </label>
          <span>
            {output ? `${outputLineCount} lines` : "Click Format or Minify"}
          </span>
        </div>
        <textarea
          id="json-output"
          value={output}
          readOnly
          spellCheck={false}
          placeholder="Formatted or minified JSON will appear here..."
          aria-label="Formatted JSON output"
          className="flex-1 w-full min-h-[280px] p-3.5 bg-slate-950/70 text-emerald-200 font-mono text-xs leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500/60 overflow-auto whitespace-pre"
        />
      </div>
    </section>
  );
}
