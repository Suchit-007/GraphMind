"use client";

import { useState } from "react";

interface TrustStripProps {
  cypher: string | null;
  intent: string | null;
}

export function TrustStrip({ cypher, intent }: TrustStripProps) {
  const [open, setOpen] = useState(false);
  if (!cypher) return null;

  return (
    <div className="panel-shadow overflow-hidden rounded-2xl border border-line/40 bg-panel">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <div>
          <div className="text-sm font-semibold text-ink">Trust strip</div>
          <div className="text-xs text-slate-600">
            {intent ? `Intent: ${intent}` : "Generated Cypher"} — collapsed by default
          </div>
        </div>
        <span className="font-mono text-xs text-teal">{open ? "Hide" : "Show"}</span>
      </button>
      {open && (
        <pre className="scrollbar-thin max-h-40 overflow-auto border-t border-line/30 bg-[#0b1220] px-4 py-3 font-mono text-[12px] leading-relaxed text-teal-soft">
          {cypher}
        </pre>
      )}
    </div>
  );
}
