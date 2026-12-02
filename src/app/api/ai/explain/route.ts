import { NextResponse } from "next/server";
import { getNode, explainNode, getSnapshot } from "@/domain/graphStore";
import { computeImpact } from "@/domain/impact";

export async function POST(request: Request) {
  const body = (await request.json()) as { id?: string };
  if (!body.id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const node = getNode(body.id);
  if (!node) {
    return NextResponse.json({ error: "Node not found" }, { status: 404 });
  }

  const impact = computeImpact(getSnapshot(), body.id, 2);
  const walkthrough =
    impact &&
    `If ${node.name} changes, ${impact.upstreamIds.length} upstream components and ${impact.downstreamIds.length} downstream components sit inside a 2-hop blast radius. Review callers and writers before releasing.`;

  return NextResponse.json({
    explanation: explainNode(node),
    walkthrough,
    impact,
  });
}
