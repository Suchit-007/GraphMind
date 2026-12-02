"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  AbstractionLevel,
  GraphData,
  GraphNode,
  ImpactResult,
  RoleLens,
} from "@/domain/types";
import { AskBar } from "./AskBar";
import { GraphCanvas } from "./GraphCanvas";
import { Inspector } from "./Inspector";
import { LevelRail } from "./LevelRail";
import { TrustStrip } from "./TrustStrip";

type AskResponse = {
  narration: string;
  cypher: string;
  nodeIds: string[];
  source: string;
};

export function Explorer() {
  const [level, setLevel] = useState<AbstractionLevel>("application");
  const [graph, setGraph] = useState<GraphData>({ nodes: [], edges: [] });
  const [source, setSource] = useState<string>("seed");
  const [loadingGraph, setLoadingGraph] = useState(true);
  const [asking, setAsking] = useState(false);
  const [blastBusy, setBlastBusy] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [spotlightIds, setSpotlightIds] = useState<string[]>([]);
  const [narration, setNarration] = useState(
    "Connect to the seed enterprise graph, then ask a question or zoom by abstraction level.",
  );
  const [cypher, setCypher] = useState<string | null>(null);
  const [impact, setImpact] = useState<ImpactResult | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [lens, setLens] = useState<RoleLens>("architect");
  const [error, setError] = useState<string | null>(null);

  const selected: GraphNode | null =
    graph.nodes.find((n) => n.id === selectedId) ?? null;

  const loadGraph = useCallback(async (nextLevel: AbstractionLevel) => {
    setLoadingGraph(true);
    setError(null);
    try {
      const res = await fetch(`/api/graph?level=${nextLevel}`);
      if (!res.ok) throw new Error("Could not load graph");
      const data = (await res.json()) as GraphData & { source: string };
      setGraph({ nodes: data.nodes, edges: data.edges });
      setSource(data.source);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load graph");
    } finally {
      setLoadingGraph(false);
    }
  }, []);

  useEffect(() => {
    void loadGraph(level);
  }, [level, loadGraph]);

  async function handleAsk(question: string) {
    setAsking(true);
    setError(null);
    setImpact(null);
    try {
      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) {
        const payload = (await res.json()) as { error?: string };
        throw new Error(payload.error || "Ask failed");
      }
      const data = (await res.json()) as AskResponse;
      setNarration(data.narration);
      setCypher(data.cypher);
      setSpotlightIds(data.nodeIds);
      setSource(data.source);
      if (data.nodeIds[0]) setSelectedId(data.nodeIds[0]);
      // Jump to a useful level when spotlight is field/program heavy
      if (question.toLowerCase().includes("field") || question.toLowerCase().includes("acct-balance")) {
        setLevel("field");
      } else if (question.toLowerCase().includes("program") || question.toLowerCase().includes("module")) {
        setLevel("program");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ask failed");
    } finally {
      setAsking(false);
    }
  }

  async function handleBlast() {
    if (!selectedId) return;
    setBlastBusy(true);
    setError(null);
    try {
      const [impactRes, explainRes] = await Promise.all([
        fetch(`/api/graph/impact?id=${encodeURIComponent(selectedId)}`),
        fetch("/api/ai/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: selectedId }),
        }),
      ]);
      if (!impactRes.ok || !explainRes.ok) {
        throw new Error("Impact analysis failed");
      }
      const impactJson = (await impactRes.json()) as { impact: ImpactResult };
      const explainJson = (await explainRes.json()) as { summary: string };
      setImpact(impactJson.impact);
      setExplanation(explainJson.summary);
      setNarration(explainJson.summary);
      setSpotlightIds([
        selectedId,
        ...impactJson.impact.upstream,
        ...impactJson.impact.downstream,
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impact analysis failed");
    } finally {
      setBlastBusy(false);
    }
  }

  return (
    <div className="explorer">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <p className="brand-name">GraphMind</p>
            <p className="brand-sub">Enterprise knowledge, without Cypher</p>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="status-pill">
            {source === "neo4j" || source === "neo4j-ready"
              ? "Neo4j ready"
              : "Seed graph"}
          </span>
          <span className="status-count">
            {graph.nodes.length} nodes · {graph.edges.length} links
          </span>
        </div>
      </header>

      <AskBar busy={asking} onAsk={handleAsk} />

      <p className={`narration ${asking ? "is-busy" : ""}`} aria-live="polite">
        {narration}
      </p>

      {error ? <p className="error-banner" role="alert">{error}</p> : null}

      <div className="workspace">
        <LevelRail
          level={level}
          onChange={(next) => {
            setLevel(next);
            setImpact(null);
          }}
        />

        <div className="canvas-column">
          {loadingGraph ? (
            <div className="canvas-loading">Drawing schematic…</div>
          ) : (
            <GraphCanvas
              graph={graph}
              spotlightIds={spotlightIds}
              impact={impact}
              lens={lens}
              selectedId={selectedId}
              onSelect={(id) => {
                setSelectedId(id);
                if (!id) {
                  setImpact(null);
                  setExplanation(null);
                }
              }}
            />
          )}
          <TrustStrip cypher={cypher} source={source} />
        </div>

        <Inspector
          node={selected}
          impact={impact}
          explanation={explanation}
          lens={lens}
          onLensChange={setLens}
          onBlast={() => void handleBlast()}
          busyBlast={blastBusy}
        />
      </div>
    </div>
  );
}
