import type { AbstractionLevel, GraphEdge, GraphNode, NodeLabel } from "./types";

const LEVEL_LABELS: Record<AbstractionLevel, NodeLabel[]> = {
  application: ["Application"],
  module: ["Application", "Module"],
  program: ["Application", "Module", "Program", "Table", "BusinessRule"],
  detail: [
    "Application",
    "Module",
    "Program",
    "Function",
    "Field",
    "Table",
    "BusinessRule",
  ],
};

export function labelsForLevel(level: AbstractionLevel): NodeLabel[] {
  return LEVEL_LABELS[level];
}

export function filterByLevel(
  nodes: GraphNode[],
  edges: GraphEdge[],
  level: AbstractionLevel,
): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const allowed = new Set(labelsForLevel(level));
  const visibleNodes = nodes.filter((n) => allowed.has(n.label));
  const ids = new Set(visibleNodes.map((n) => n.id));
  const visibleEdges = edges.filter((e) => ids.has(e.from) && ids.has(e.to));
  return { nodes: visibleNodes, edges: visibleEdges };
}

export function nextLevel(level: AbstractionLevel): AbstractionLevel | null {
  const order: AbstractionLevel[] = ["application", "module", "program", "detail"];
  const idx = order.indexOf(level);
  return idx < order.length - 1 ? order[idx + 1] : null;
}

export function previousLevel(level: AbstractionLevel): AbstractionLevel | null {
  const order: AbstractionLevel[] = ["application", "module", "program", "detail"];
  const idx = order.indexOf(level);
  return idx > 0 ? order[idx - 1] : null;
}
