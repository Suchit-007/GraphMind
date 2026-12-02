import type { GraphEdge, GraphSnapshot, ImpactResult } from "./types";

function neighbors(
  edges: GraphEdge[],
  id: string,
  direction: "out" | "in" | "both",
): string[] {
  const result: string[] = [];
  for (const edge of edges) {
    if ((direction === "out" || direction === "both") && edge.from === id) {
      result.push(edge.to);
    }
    if ((direction === "in" || direction === "both") && edge.to === id) {
      result.push(edge.from);
    }
  }
  return result;
}

function walk(
  edges: GraphEdge[],
  start: string,
  direction: "out" | "in",
  maxHops: number,
): { ids: string[]; hops: Record<string, number>; edgeIds: string[] } {
  const hops: Record<string, number> = {};
  const edgeIds = new Set<string>();
  const queue: Array<{ id: string; depth: number }> = [{ id: start, depth: 0 }];
  const seen = new Set<string>([start]);

  while (queue.length) {
    const current = queue.shift()!;
    if (current.depth >= maxHops) continue;
    for (const edge of edges) {
      let next: string | null = null;
      if (direction === "out" && edge.from === current.id) next = edge.to;
      if (direction === "in" && edge.to === current.id) next = edge.from;
      if (!next || seen.has(next)) continue;
      seen.add(next);
      hops[next] = current.depth + 1;
      edgeIds.add(edge.id);
      queue.push({ id: next, depth: current.depth + 1 });
    }
  }

  return {
    ids: Object.keys(hops),
    hops,
    edgeIds: [...edgeIds],
  };
}

export function computeImpact(
  snapshot: GraphSnapshot,
  centerId: string,
  maxHops = 3,
): ImpactResult | null {
  if (!snapshot.nodes.some((n) => n.id === centerId)) return null;

  const upstream = walk(snapshot.edges, centerId, "in", maxHops);
  const downstream = walk(snapshot.edges, centerId, "out", maxHops);

  return {
    centerId,
    upstreamIds: upstream.ids,
    downstreamIds: downstream.ids,
    edgeIds: [...new Set([...upstream.edgeIds, ...downstream.edgeIds])],
    hops: { ...upstream.hops, ...downstream.hops, [centerId]: 0 },
  };
}

export function expandNeighbors(
  snapshot: GraphSnapshot,
  nodeId: string,
): { nodeIds: string[]; edgeIds: string[] } {
  const nodeIds = new Set<string>([nodeId]);
  const edgeIds: string[] = [];
  for (const edge of snapshot.edges) {
    if (edge.from === nodeId || edge.to === nodeId) {
      edgeIds.push(edge.id);
      nodeIds.add(edge.from);
      nodeIds.add(edge.to);
    }
  }
  return { nodeIds: [...nodeIds], edgeIds };
}

export { neighbors };
