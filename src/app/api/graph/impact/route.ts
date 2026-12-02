import { NextResponse } from "next/server";
import { computeImpact } from "@/domain/impact";
import { getSnapshot, getNode, explainNode } from "@/domain/graphStore";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const snapshot = getSnapshot();
  const impact = computeImpact(snapshot, id, 3);
  if (!impact) {
    return NextResponse.json({ error: "Node not found" }, { status: 404 });
  }

  const node = getNode(id)!;
  const relatedNodes = snapshot.nodes.filter(
    (n) =>
      n.id === id ||
      impact.upstreamIds.includes(n.id) ||
      impact.downstreamIds.includes(n.id),
  );
  const relatedEdges = snapshot.edges.filter((e) => impact.edgeIds.includes(e.id));

  return NextResponse.json({
    impact,
    node,
    explanation: explainNode(node),
    nodes: relatedNodes,
    edges: relatedEdges,
  });
}
