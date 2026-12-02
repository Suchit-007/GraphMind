import type { AbstractionLevel, GraphData, NodeKind } from "./types";

const LEVEL_KINDS: Record<AbstractionLevel, NodeKind[]> = {
  application: ["Application", "Module", "BusinessRule"],
  program: ["Application", "Module", "Program", "Table", "BusinessRule"],
  field: [
    "Application",
    "Module",
    "Program",
    "Function",
    "Field",
    "Table",
    "BusinessRule",
  ],
};

export function kindsForLevel(level: AbstractionLevel): NodeKind[] {
  return LEVEL_KINDS[level];
}

export function filterByLevel(
  graph: GraphData,
  level: AbstractionLevel,
): GraphData {
  const allowed = new Set(kindsForLevel(level));
  const nodes = graph.nodes.filter((n) => allowed.has(n.kind));
  const ids = new Set(nodes.map((n) => n.id));
  const edges = graph.edges.filter((e) => ids.has(e.from) && ids.has(e.to));
  return { nodes, edges };
}
