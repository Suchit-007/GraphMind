import type { GraphData, GraphNode, NodeKind } from "@/domain/types";

export interface LaidOutNode extends GraphNode {
  x: number;
  y: number;
}

const KIND_COLUMN: Record<NodeKind, number> = {
  Application: 0,
  Module: 1,
  Program: 2,
  Function: 3,
  Field: 4,
  Table: 2.5,
  BusinessRule: 0.5,
};

export function layoutGraph(graph: GraphData): LaidOutNode[] {
  const buckets = new Map<number, GraphNode[]>();
  for (const node of graph.nodes) {
    const col = KIND_COLUMN[node.kind] ?? 2;
    const list = buckets.get(col) ?? [];
    list.push(node);
    buckets.set(col, list);
  }

  const laid: LaidOutNode[] = [];
  for (const [col, list] of [...buckets.entries()].sort((a, b) => a[0] - b[0])) {
    list
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach((node, index) => {
        laid.push({
          ...node,
          x: 120 + col * 220,
          y: 80 + index * 110,
        });
      });
  }
  return laid;
}
