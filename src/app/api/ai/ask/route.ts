import { NextResponse } from "next/server";
import { answerQuestion } from "@/domain/ask";
import { assertReadOnlyCypher, CypherGuardError } from "@/domain/cypherGuard";
import { getGraph } from "@/lib/graphStore";
import { fetchSubgraphFromNeo4j, neo4jConfigured } from "@/lib/neo4j";

export async function POST(request: Request) {
  const body = (await request.json()) as { question?: string };
  const question = body.question?.trim();
  if (!question) {
    return NextResponse.json({ error: "Question required" }, { status: 400 });
  }

  const graph = getGraph();
  const answer = answerQuestion(graph, question);

  let guardedCypher = answer.cypher;
  try {
    guardedCypher = assertReadOnlyCypher(answer.cypher);
  } catch (error) {
    if (error instanceof CypherGuardError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }

  let source: "seed" | "neo4j" = "seed";
  if (neo4jConfigured()) {
    try {
      const live = await fetchSubgraphFromNeo4j(guardedCypher);
      if (live && live.nodes.length) {
        source = "neo4j";
      }
    } catch {
      source = "seed";
    }
  }

  const nodes = graph.nodes.filter((n) => answer.nodeIds.includes(n.id));
  const edges = graph.edges.filter((e) => answer.edgeIds.includes(e.id));

  return NextResponse.json({
    ...answer,
    cypher: guardedCypher,
    nodes,
    edges,
    source,
  });
}
