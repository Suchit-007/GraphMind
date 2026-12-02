import { NextResponse } from "next/server";
import { filterByLevel } from "@/domain/lod";
import type { AbstractionLevel } from "@/domain/types";
import { getGraph } from "@/lib/graphStore";
import { neo4jConfigured } from "@/lib/neo4j";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const level = (searchParams.get("level") || "application") as AbstractionLevel;
  const graph = filterByLevel(getGraph(), level);

  return NextResponse.json({
    ...graph,
    source: neo4jConfigured() ? "neo4j-ready" : "seed",
    level,
  });
}
