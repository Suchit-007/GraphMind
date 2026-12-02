import { NextResponse } from "next/server";
import { computeImpact } from "@/domain/impact";
import { getGraph } from "@/lib/graphStore";

export async function POST(request: Request) {
  const body = (await request.json()) as { id?: string };
  const id = body.id?.trim();
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const graph = getGraph();
  const node = graph.nodes.find((n) => n.id === id);
  if (!node) {
    return NextResponse.json({ error: "Node not found" }, { status: 404 });
  }

  const impact = computeImpact(graph, id, 3);
  const upstreamNames = impact.upstream
    .map((uid) => graph.nodes.find((n) => n.id === uid)?.name)
    .filter(Boolean)
    .slice(0, 5);
  const downstreamNames = impact.downstream
    .map((uid) => graph.nodes.find((n) => n.id === uid)?.name)
    .filter(Boolean)
    .slice(0, 5);

  const summary = [
    `${node.businessLabel || node.name} is a ${node.kind.toLowerCase()} in the enterprise graph.`,
    node.description,
    upstreamNames.length
      ? `Upstream pressure comes from ${upstreamNames.join(", ")}.`
      : "No upstream dependents within three hops.",
    downstreamNames.length
      ? `Downstream blast reaches ${downstreamNames.join(", ")}.`
      : "No downstream dependents within three hops.",
  ].join(" ");

  return NextResponse.json({
    id,
    summary,
    impact,
  });
}
