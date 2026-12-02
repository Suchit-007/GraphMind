"use client";

import type { GraphNode, RoleLens } from "@/domain/types";

interface InspectorProps {
  node: GraphNode | null;
  lens: RoleLens;
  onLensChange: (lens: RoleLens) => void;
  onBlast: () => void;
  explanation: string | null;
}

export function Inspector({
  node,
  lens,
  onLensChange,
  onBlast,
  explanation,
}: InspectorProps) {
  const title = node
    ? lens === "analyst"
      ? node.businessName ?? node.name
      : node.name
    : "Select a component";

  return (
    <aside className="panel-shadow flex h-full flex-col rounded-2xl border border-line/40 bg-panel">
      <div className="border-b border-line/30 px-4 py-3">
        <div className="text-sm font-semibold">Inspector</div>
        <div className="mt-2 flex gap-1 rounded-xl bg-mist p-1">
          {(["architect", "developer", "analyst"] as RoleLens[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onLensChange(item)}
              className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] capitalize transition ${
                lens === item ? "bg-white font-semibold text-ink shadow-sm" : "text-slate-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-auto px-4 py-4 scrollbar-thin">
        {!node ? (
          <p className="text-sm leading-relaxed text-slate-600">
            Click a node on the map, or ask a question to spotlight a subgraph.
          </p>
        ) : (
          <>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wide text-teal">
                {node.label}
              </div>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">{title}</h2>
              {lens !== "analyst" && node.businessName && (
                <p className="mt-1 text-sm text-slate-600">{node.businessName}</p>
              )}
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{node.description}</p>
            {explanation && (
              <p className="rounded-xl bg-teal-soft/60 px-3 py-2 text-sm leading-relaxed text-ink">
                {explanation}
              </p>
            )}
            <button
              type="button"
              onClick={onBlast}
              className="w-full rounded-xl bg-blast px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Show blast radius
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
