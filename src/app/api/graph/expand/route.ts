import { NextResponse } from "next/server";
import { expandNeighbors } from "@/domain/impact";
import { getSnapshot } from "@/domain/graphStore";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const snapshot = getSnapshot();
  const expanded = expandNeighbors(snapshot, id);
  const nodes = snapshot.nodes.filter((n) => expanded.nodeIds.includes(n.id));
  const edges = snapshot.edges.filter((e) => expanded.edgeIds.includes(e.id));

  return NextResponse.json({ nodes, edges });
}
