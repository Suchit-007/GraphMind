import { NextResponse } from "next/server";
import { getSnapshot } from "@/domain/graphStore";
import { filterByLevel } from "@/domain/lod";
import type { AbstractionLevel } from "@/domain/types";
import { isNeo4jConfigured } from "@/lib/neo4j";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const level = (searchParams.get("level") ?? "module") as AbstractionLevel;
  const snapshot = getSnapshot();
  const view = filterByLevel(snapshot.nodes, snapshot.edges, level);

  return NextResponse.json({
    source: isNeo4jConfigured() ? "neo4j+seed-fallback" : "seed",
    level,
    ...view,
    totals: {
      nodes: snapshot.nodes.length,
      edges: snapshot.edges.length,
    },
  });
}
