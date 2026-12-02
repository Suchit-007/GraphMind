"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { NodeKind, RoleLens } from "@/domain/types";

export type GraphNodeData = {
  label: string;
  kind: NodeKind;
  description: string;
  businessLabel?: string;
  lens: RoleLens;
  highlighted: boolean;
  dimmed: boolean;
  blast?: "focus" | "upstream" | "downstream" | null;
};

const KIND_TONE: Record<NodeKind, string> = {
  Application: "var(--gm-app)",
  Module: "var(--gm-module)",
  Program: "var(--gm-program)",
  Function: "var(--gm-function)",
  Field: "var(--gm-field)",
  Table: "var(--gm-table)",
  BusinessRule: "var(--gm-rule)",
};

export function GraphMindNode({ data }: NodeProps) {
  const d = data as GraphNodeData;
  const title =
    d.lens === "analyst" && d.businessLabel ? d.businessLabel : d.label;
  const tone = KIND_TONE[d.kind];

  return (
    <div
      className={[
        "gm-node",
        d.highlighted ? "is-hot" : "",
        d.dimmed ? "is-dim" : "",
        d.blast ? `is-blast-${d.blast}` : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ ["--node-tone" as string]: tone }}
    >
      <Handle type="target" position={Position.Left} className="gm-handle" />
      <span className="gm-node-kind">{d.kind}</span>
      <strong className="gm-node-title">{title}</strong>
      <Handle type="source" position={Position.Right} className="gm-handle" />
    </div>
  );
}
