import { SEED_GRAPH } from "@/data/seed";
import type { GraphNode, GraphSnapshot } from "./types";

export function getSnapshot(): GraphSnapshot {
  return SEED_GRAPH;
}

export function getNode(id: string): GraphNode | undefined {
  return SEED_GRAPH.nodes.find((n) => n.id === id);
}

export function searchNodes(query: string): GraphNode[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return SEED_GRAPH.nodes.filter(
    (n) =>
      n.name.toLowerCase().includes(q) ||
      n.businessName?.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q) ||
      n.label.toLowerCase().includes(q),
  );
}

export function explainNode(node: GraphNode): string {
  const depsOut = SEED_GRAPH.edges.filter((e) => e.from === node.id).length;
  const depsIn = SEED_GRAPH.edges.filter((e) => e.to === node.id).length;
  return `${node.label} “${node.businessName ?? node.name}” — ${node.description} It has ${depsIn} upstream and ${depsOut} downstream links in the seeded estate.`;
}
