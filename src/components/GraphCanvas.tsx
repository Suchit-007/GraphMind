"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GraphEdge, GraphNode, ImpactResult, RoleLens } from "@/domain/types";

interface GraphCanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedId: string | null;
  spotlightIds: Set<string>;
  impact: ImpactResult | null;
  lens: RoleLens;
  dimmed: boolean;
  onSelect: (id: string) => void;
  onExpand: (id: string) => void;
}

const LABEL_COLOR: Record<string, string> = {
  Application: "#0f766e",
  Module: "#1d4ed8",
  Program: "#0b1220",
  Function: "#475569",
  Field: "#9a3412",
  Table: "#7c3aed",
  BusinessRule: "#be185d",
};

function nodeTitle(node: GraphNode, lens: RoleLens) {
  if (lens === "analyst") return node.businessName ?? node.name;
  return node.name;
}

export function GraphCanvas({
  nodes,
  edges,
  selectedId,
  spotlightIds,
  impact,
  lens,
  dimmed,
  onSelect,
  onExpand,
}: GraphCanvasProps) {
  const [zoom, setZoom] = useState(1);
  const dragging = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  useEffect(() => {
    setOffset({ x: 0, y: 0 });
    setZoom(1);
  }, [nodes]);

  const bounds = useMemo(() => {
    if (!nodes.length) return { minX: 0, minY: 0, maxX: 1000, maxY: 700 };
    const xs = nodes.map((n) => n.x);
    const ys = nodes.map((n) => n.y);
    const pad = 90;
    return {
      minX: Math.min(...xs) - pad,
      minY: Math.min(...ys) - pad,
      maxX: Math.max(...xs) + pad,
      maxY: Math.max(...ys) + pad,
    };
  }, [nodes]);

  const viewW = Math.max(bounds.maxX - bounds.minX, 400) / zoom;
  const viewH = Math.max(bounds.maxY - bounds.minY, 300) / zoom;
  const viewX = bounds.minX + (bounds.maxX - bounds.minX - viewW) / 2 + offset.x;
  const viewY = bounds.minY + (bounds.maxY - bounds.minY - viewH) / 2 + offset.y;

  const impactSet = useMemo(() => {
    if (!impact) return new Set<string>();
    return new Set([impact.centerId, ...impact.upstreamIds, ...impact.downstreamIds]);
  }, [impact]);

  return (
    <div
      className="schematic-grid relative h-full min-h-[420px] overflow-hidden rounded-2xl border border-line/40 bg-white/55"
      onWheel={(e) => {
        e.preventDefault();
        setZoom((z) => Math.min(2.2, Math.max(0.6, z + (e.deltaY > 0 ? -0.08 : 0.08))));
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("[data-node]")) return;
        dragging.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        const dx = (e.clientX - dragging.current.x) * (viewW / 900);
        const dy = (e.clientY - dragging.current.y) * (viewH / 520);
        setOffset({
          x: dragging.current.ox - dx,
          y: dragging.current.oy - dy,
        });
      }}
      onPointerUp={() => {
        dragging.current = null;
      }}
    >
      <svg
        className="h-full w-full touch-none"
        viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
        role="img"
        aria-label="Knowledge graph canvas"
      >
        {edges.map((edge) => {
          const from = nodeMap.get(edge.from);
          const to = nodeMap.get(edge.to);
          if (!from || !to) return null;
          const inSpotlight =
            spotlightIds.size === 0 ||
            (spotlightIds.has(edge.from) && spotlightIds.has(edge.to));
          const inImpact = impact?.edgeIds.includes(edge.id);
          const muted = dimmed && !inSpotlight && !inImpact;
          return (
            <line
              key={edge.id}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={inImpact ? "var(--blast)" : inSpotlight && dimmed ? "var(--teal)" : "#94a3b8"}
              strokeWidth={inImpact || (inSpotlight && dimmed) ? 3 : 1.5}
              strokeOpacity={muted ? 0.12 : inImpact ? 0.95 : 0.55}
              className={inImpact ? "animate-blast" : undefined}
            />
          );
        })}

        {nodes.map((node) => {
          const selected = node.id === selectedId;
          const spotted = spotlightIds.size === 0 || spotlightIds.has(node.id);
          const blasted = impactSet.has(node.id);
          const muted = dimmed && !spotted && !blasted;
          const fill = blasted
            ? "var(--blast-soft)"
            : spotted && dimmed
              ? "var(--teal-soft)"
              : "#ffffff";
          const stroke = blasted
            ? "var(--blast)"
            : selected
              ? "var(--ink)"
              : LABEL_COLOR[node.label] ?? "#64748b";
          const r = node.label === "Application" ? 36 : node.label === "Module" ? 30 : 24;
          const title = nodeTitle(node, lens);

          return (
            <g
              key={node.id}
              transform={`translate(${node.x} ${node.y})`}
              opacity={muted ? 0.16 : 1}
              style={{ cursor: "pointer" }}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(node.id);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                onExpand(node.id);
              }}
            >
              <circle
                data-node="true"
                r={r + (selected ? 5 : 0)}
                fill={fill}
                stroke={stroke}
                strokeWidth={selected ? 3.5 : 2}
              />
              <text
                textAnchor="middle"
                y={5}
                className="select-none"
                style={{
                  fontSize: node.label === "Application" ? 14 : 12,
                  fontWeight: 650,
                  fill: "var(--ink)",
                }}
              >
                {title.length > 18 ? `${title.slice(0, 17)}…` : title}
              </text>
              <text textAnchor="middle" y={r + 18} style={{ fontSize: 11, fill: "#64748b" }}>
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-white/80 px-2 py-1 text-[11px] text-slate-600 backdrop-blur">
        Drag to pan · scroll to zoom · double-click to expand
      </div>
    </div>
  );
}
