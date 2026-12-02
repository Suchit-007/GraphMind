import { computeImpact } from "./impact";
import type { AskResult, GraphData, GraphNode } from "./types";

function nodesByIds(graph: GraphData, ids: string[]): GraphNode[] {
  const set = new Set(ids);
  return graph.nodes.filter((n) => set.has(n.id));
}

function edgesTouching(graph: GraphData, ids: string[]) {
  const set = new Set(ids);
  return graph.edges.filter((e) => set.has(e.from) && set.has(e.to));
}

function findByName(
  graph: GraphData,
  needle: string,
  kind?: GraphNode["kind"],
) {
  const lower = needle.toLowerCase();
  const pool = kind ? graph.nodes.filter((n) => n.kind === kind) : graph.nodes;
  const exact = pool.find(
    (n) =>
      n.name.toLowerCase() === lower ||
      n.id.toLowerCase() === lower ||
      n.businessLabel?.toLowerCase() === lower,
  );
  if (exact) return exact;
  return pool.find(
    (n) =>
      n.name.toLowerCase().includes(lower) ||
      n.id.toLowerCase().includes(lower) ||
      n.businessLabel?.toLowerCase().includes(lower),
  );
}

function pack(
  graph: GraphData,
  ids: string[],
  intent: string,
  narration: string,
  cypher: string,
): AskResult {
  const unique = [...new Set(ids)];
  const edges = edgesTouching(graph, unique);
  return {
    intent,
    narration,
    cypher,
    nodeIds: unique,
    edgeIds: edges.map((e) => e.id),
  };
}

export function answerQuestion(graph: GraphData, question: string): AskResult {
  const q = question.toLowerCase();

  if (
    q.includes("account-update") ||
    (q.includes("depend") && q.includes("cobol")) ||
    (q.includes("programs") && q.includes("module"))
  ) {
    const module = findByName(graph, "ACCOUNT-UPDATE")!;
    const dependents = graph.edges
      .filter((e) => e.to === module.id && (e.kind === "DEPENDS_ON" || e.kind === "CONTAINS"))
      .map((e) => e.from);
    const programs = nodesByIds(graph, dependents).filter(
      (n) => n.kind === "Program" || n.kind === "Module",
    );
    const ids = [module.id, ...programs.map((p) => p.id), module.parentId].filter(
      Boolean,
    ) as string[];
    return pack(
      graph,
      ids,
      "module-dependents",
      `${programs.length} programs sit on the ACCOUNT-UPDATE COBOL module. Spotlighting the module and its direct dependents so you can judge change risk before touching it.`,
      `MATCH (p:Program)-[:DEPENDS_ON]->(m:Module {name:'ACCOUNT-UPDATE'})
RETURN p, m
LIMIT 50`,
    );
  }

  if (
    (q.includes("business rule") || q.includes("rules")) &&
    (q.includes("account") || q.includes("table"))
  ) {
    const table = findByName(graph, "ACCOUNT", "Table")!;
    const ruleIds = graph.edges
      .filter((e) => e.kind === "ENFORCES" && e.to === table.id)
      .map((e) => e.from);
    const ids = [table.id, ...ruleIds];
    return pack(
      graph,
      ids,
      "table-rules",
      `Business rules ${nodesByIds(graph, ruleIds)
        .map((r) => r.name)
        .join(", ")} enforce constraints on the ACCOUNT table. Changing the table without reviewing these rules risks policy violations.`,
      `MATCH (r:BusinessRule)-[:ENFORCES]->(t:Table {name:'ACCOUNT'})
RETURN r, t`,
    );
  }

  if (
    q.includes("acct-balance") ||
    (q.includes("modif") && q.includes("field")) ||
    (q.includes("affected") && q.includes("balance"))
  ) {
    const field = findByName(graph, "ACCT-BALANCE")!;
    const impact = computeImpact(graph, field.id, 3);
    const ids = [field.id, ...impact.upstream, ...impact.downstream];
    return pack(
      graph,
      ids,
      "field-impact",
      `Modifying ACCT-BALANCE ripples through ${impact.upstream.length} upstream and ${impact.downstream.length} downstream components, including overdraft policy and balance writers. Review the blast radius before schema or copybook changes.`,
      `MATCH path = (n {id:'fld-acct-balance'})<-[*1..3]-()
RETURN path
UNION
MATCH path = (n {id:'fld-acct-balance'})-[*1..3]->()
RETURN path`,
    );
  }

  if (q.includes("wire") || q.includes("payment")) {
    const focus = ["app-payments", "mod-wire", "prog-wire-out", "rule-aml", "tbl-wire"];
    return pack(
      graph,
      focus,
      "payments-slice",
      "Payments Hub depends on Core Banking and is gated by AML thresholds. Here is the wire path from application down to the wire log.",
      `MATCH (a:Application {name:'Payments Hub'})-[*1..3]-(n)
RETURN a, n
LIMIT 40`,
    );
  }

  // Default overview: applications + key modules
  const overview = graph.nodes
    .filter((n) => n.kind === "Application" || n.kind === "Module")
    .map((n) => n.id);
  return pack(
    graph,
    overview,
    "overview",
    "Starting at the architecture level. Ask about a COBOL module, a table's rules, or the impact of changing a field to spotlight the relevant subgraph.",
    `MATCH (a:Application)-[:CONTAINS]->(m:Module)
RETURN a, m`,
  );
}

export const SUGGESTED_QUESTIONS = [
  "Which programs depend on the ACCOUNT-UPDATE COBOL module?",
  "Which business rules relate to the ACCOUNT database table?",
  "Which components would be affected by modifying ACCT-BALANCE?",
  "Show me the wire payment path and AML checks",
] as const;
