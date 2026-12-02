import type { GraphData, ImpactResult } from "./types";

function walk(
  graph: GraphData,
  start: string,
  direction: "out" | "in",
  maxHops: number,
): { ids: string[]; hops: Record<string, number> } {
  const hops: Record<string, number> = {};
  const queue: Array<{ id: string; hop: number }> = [{ id: start, hop: 0 }];
  const seen = new Set<string>([start]);

  while (queue.length) {
    const current = queue.shift()!;
    if (current.hop >= maxHops) continue;

    for (const edge of graph.edges) {
      const next =
        direction === "out"
          ? edge.from === current.id
            ? edge.to
            : null
          : edge.to === current.id
            ? edge.from
            : null;
      if (!next || seen.has(next)) continue;
      seen.add(next);
      hops[next] = current.hop + 1;
      queue.push({ id: next, hop: current.hop + 1 });
    }
  }

  return { ids: Object.keys(hops), hops };
}

export function computeImpact(
  graph: GraphData,
  focusId: string,
  maxHops = 4,
): ImpactResult {
  const exists = graph.nodes.some((n) => n.id === focusId);
  if (!exists) {
    return { focusId, upstream: [], downstream: [], hops: {} };
  }

  const up = walk(graph, focusId, "in", maxHops);
  const down = walk(graph, focusId, "out", maxHops);

  return {
    focusId,
    upstream: up.ids,
    downstream: down.ids,
    hops: { ...up.hops, ...down.hops },
  };
}
