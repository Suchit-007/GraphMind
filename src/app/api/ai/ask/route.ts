import { NextResponse } from "next/server";
import { answerQuestion } from "@/domain/ask";
import { guardCypher } from "@/domain/cypherGuard";
import { getSnapshot } from "@/domain/graphStore";

export async function POST(request: Request) {
  const body = (await request.json()) as { question?: string };
  const question = body.question?.trim();
  if (!question) {
    return NextResponse.json({ error: "question is required" }, { status: 400 });
  }

  const snapshot = getSnapshot();
  const answer = answerQuestion(snapshot, question);
  const guarded = guardCypher(answer.cypher);

  const nodes = snapshot.nodes.filter((n) => answer.nodeIds.includes(n.id));
  const edges = snapshot.edges.filter((e) => answer.edgeIds.includes(e.id));

  return NextResponse.json({
    ...answer,
    cypher: guarded.ok ? guarded.query : answer.cypher,
    guard: guarded,
    nodes,
    edges,
  });
}
