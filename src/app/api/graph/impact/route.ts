import { NextResponse } from "next/server";
import { computeImpact } from "@/domain/impact";
import { getGraph } from "@/lib/graphStore";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const focusId = searchParams.get("id");
  if (!focusId) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const hops = Number(searchParams.get("hops") || "4");
  const graph = getGraph();
  const impact = computeImpact(graph, focusId, hops);
  const focus = graph.nodes.find((n) => n.id === focusId) ?? null;

  return NextResponse.json({ impact, focus });
}
