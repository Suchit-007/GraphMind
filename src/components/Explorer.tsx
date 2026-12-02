"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AskBar } from "./AskBar";
import { GraphCanvas } from "./GraphCanvas";
import { ImpactPanel } from "./ImpactPanel";
import { Inspector } from "./Inspector";
import { LevelRail } from "./LevelRail";
import { TrustStrip } from "./TrustStrip";
import type {
  AbstractionLevel,
  GraphEdge,
  GraphNode,
  ImpactResult,
  RoleLens,
} from "@/domain/types";

interface OverviewResponse {
  nodes: GraphNode[];
  edges: GraphEdge[];
  source: string;
  totals: { nodes: number; edges: number };
}

export function Explorer() {
  const [level, setLevel] = useState<AbstractionLevel>("module");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [source, setSource] = useState("seed");
  const [totals, setTotals] = useState({ nodes: 0, edges: 0 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [spotlightIds, setSpotlightIds] = useState<Set<string>>(new Set());
  const [dimmed, setDimmed] = useState(false);
  const [cypher, setCypher] = useState<string | null>(null);
  const [intent, setIntent] = useState<string | null>(null);
  const [narration, setNarration] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [impact, setImpact] = useState<ImpactResult | null>(null);
  const [walkthrough, setWalkthrough] = useState<string | null>(null);
  const [lens, setLens] = useState<RoleLens>("architect");
  const [error, setError] = useState<string | null>(null);

  const selected = useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? null,
    [nodes, selectedId],
  );

  const loadOverview = useCallback(async (nextLevel: AbstractionLevel) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/graph/overview?level=${nextLevel}`);
      const data = (await res.json()) as OverviewResponse;
      setLevel(nextLevel);
      setNodes(data.nodes);
      setEdges(data.edges);
      setSource(data.source);
      setTotals(data.totals);
      setSpotlightIds(new Set());
      setDimmed(false);
      setImpact(null);
      setWalkthrough(null);
      setCypher(null);
      setIntent(null);
      setNarration(null);
      setExplanation(null);
    } catch {
      setError("Could not load graph overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview("module");
  }, [loadOverview]);

  const onAsk = async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Ask failed");

      // Keep full estate at the answer's level, then spotlight the match.
      const overviewRes = await fetch(`/api/graph/overview?level=${data.focusLevel}`);
      const overview = (await overviewRes.json()) as OverviewResponse;
      setLevel(data.focusLevel);
      setNodes(overview.nodes);
      setEdges(overview.edges);
      setSource(overview.source);
      setTotals(overview.totals);
      setSpotlightIds(new Set(data.nodeIds as string[]));
      setDimmed(true);
      setCypher(data.cypher);
      setIntent(data.intent);
      setNarration(data.narration);
      setImpact(null);
      setWalkthrough(null);
      setSelectedId((data.nodeIds as string[])[0] ?? null);
      setExplanation(data.narration);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ask failed");
    } finally {
      setLoading(false);
    }
  };

  const onSelect = async (id: string) => {
    setSelectedId(id);
    try {
      const res = await fetch("/api/ai/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (res.ok) setExplanation(data.explanation);
    } catch {
      /* ignore */
    }
  };

  const onBlast = async () => {
    if (!selectedId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/graph/impact?id=${selectedId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Impact failed");

      // Jump to detail level so blast-radius nodes stay in a coherent LOD view.
      const overviewRes = await fetch("/api/graph/overview?level=detail");
      const overview = (await overviewRes.json()) as OverviewResponse;
      setLevel("detail");
      setNodes(overview.nodes);
      setEdges(overview.edges);
      setSource(overview.source);
      setTotals(overview.totals);

      setImpact(data.impact);
      setWalkthrough(
        `If ${data.node.name} changes, ${data.impact.upstreamIds.length} upstream and ${data.impact.downstreamIds.length} downstream components sit in the blast radius.`,
      );
      setDimmed(true);
      setSpotlightIds(
        new Set([
          data.impact.centerId,
          ...data.impact.upstreamIds,
          ...data.impact.downstreamIds,
        ]),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impact failed");
    } finally {
      setLoading(false);
    }
  };

  const onExpand = async (id: string) => {
    const res = await fetch(`/api/graph/expand?id=${id}`);
    const data = await res.json();
    if (!res.ok) return;
    setNodes((prev) => {
      const map = new Map(prev.map((n) => [n.id, n]));
      for (const n of data.nodes as GraphNode[]) map.set(n.id, n);
      return [...map.values()];
    });
    setEdges((prev) => {
      const map = new Map(prev.map((e) => [e.id, e]));
      for (const e of data.edges as GraphEdge[]) map.set(e.id, e);
      return [...map.values()];
    });
    setSelectedId(id);
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col gap-4 px-4 py-4 md:px-6 md:py-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="font-mono text-xs tracking-[0.18em] text-teal">GRAPHMIND</div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            Explore relationships without Cypher
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
            Semantic zoom across enterprise knowledge. Ask in English, spotlight the subgraph,
            then inspect blast radius before you change a field.
          </p>
        </div>
        <div className="rounded-2xl border border-line/40 bg-panel px-4 py-3 text-sm text-slate-600">
          <div>
            Source: <span className="font-medium text-ink">{source}</span>
          </div>
          <div className="font-mono text-xs">
            {totals.nodes} nodes · {totals.edges} edges · level {level}
          </div>
        </div>
      </header>

      <AskBar
        value={question}
        loading={loading}
        onChange={setQuestion}
        onAsk={onAsk}
      />

      {error && (
        <div className="rounded-xl border border-blast/30 bg-blast-soft px-4 py-3 text-sm text-blast">
          {error}
        </div>
      )}

      {narration && (
        <div className="animate-spotlight rounded-2xl border border-teal/25 bg-teal-soft/50 px-4 py-3 text-sm leading-relaxed text-ink">
          {narration}
        </div>
      )}

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[auto_minmax(0,1fr)_320px]">
        <LevelRail level={level} onChange={(next) => void loadOverview(next)} />

        <div className="flex min-h-[560px] flex-col gap-3">
          <div className="grid gap-3 lg:grid-cols-2">
            <ImpactPanel
              impact={impact}
              walkthrough={walkthrough}
              onClear={() => {
                setImpact(null);
                setWalkthrough(null);
              }}
            />
            <TrustStrip cypher={cypher} intent={intent} />
          </div>
          <div className="min-h-[560px] flex-1">
            <GraphCanvas
              nodes={nodes}
              edges={edges}
              selectedId={selectedId}
              spotlightIds={spotlightIds}
              impact={impact}
              lens={lens}
              dimmed={dimmed}
              onSelect={onSelect}
              onExpand={onExpand}
            />
          </div>
        </div>

        <Inspector
          node={selected}
          lens={lens}
          onLensChange={setLens}
          onBlast={onBlast}
          explanation={explanation}
        />
      </div>
    </div>
  );
}
