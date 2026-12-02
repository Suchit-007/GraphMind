"use client";

import type { ImpactResult } from "@/domain/types";

interface ImpactPanelProps {
  impact: ImpactResult | null;
  walkthrough: string | null;
  onClear: () => void;
}

export function ImpactPanel({ impact, walkthrough, onClear }: ImpactPanelProps) {
  if (!impact) return null;

  return (
    <div className="panel-shadow rounded-2xl border border-blast/30 bg-blast-soft/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-blast">Blast radius</div>
          <p className="mt-1 text-xs text-slate-700">
            Upstream {impact.upstreamIds.length} · Downstream {impact.downstreamIds.length} ·
            within 3 hops
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg px-2 py-1 text-xs text-slate-600 hover:bg-white"
        >
          Clear
        </button>
      </div>
      {walkthrough && (
        <p className="mt-3 text-sm leading-relaxed text-ink">{walkthrough}</p>
      )}
    </div>
  );
}
