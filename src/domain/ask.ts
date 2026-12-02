import type { AbstractionLevel, AskResult, GraphSnapshot } from "./types";

interface Pattern {
  intent: string;
  match: RegExp;
  resolve: (snapshot: GraphSnapshot) => AskResult;
}

function subgraph(
  snapshot: GraphSnapshot,
  nodeIds: string[],
  intent: string,
  narration: string,
  cypher: string,
  focusLevel: AbstractionLevel,
): AskResult {
  const idSet = new Set(nodeIds);
  const edgeIds = snapshot.edges
    .filter((e) => idSet.has(e.from) && idSet.has(e.to))
    .map((e) => e.id);
  return { intent, narration, cypher, nodeIds, edgeIds, focusLevel };
}

const PATTERNS: Pattern[] = [
  {
    intent: "cobol-dependents",
    match: /depend.*(cobol|account[- ]?update|accupd)|programs?\s+depend/i,
    resolve: (snapshot) => {
      const module = snapshot.nodes.find((n) => n.name === "ACCOUNT-UPDATE");
      const dependents = snapshot.edges
        .filter((e) => e.to === module?.id && (e.type === "CALLS" || e.type === "DEPENDS_ON"))
        .map((e) => e.from);
      const ids = [module?.id, ...dependents].filter(Boolean) as string[];
      return subgraph(
        snapshot,
        ids,
        "cobol-dependents",
        "Programs that depend on the ACCOUNT-UPDATE COBOL module are highlighted. These callers would break if the module signature changes.",
        "MATCH (p:Program)-[:CALLS|DEPENDS_ON]->(m:Module {name:'ACCOUNT-UPDATE'}) RETURN p, m LIMIT 50",
        "program",
      );
    },
  },
  {
    intent: "rules-for-table",
    match: /(business\s+)?rules?.*(table|customer|acct)|relate.*(database|table)/i,
    resolve: (snapshot) => {
      const table = snapshot.nodes.find((n) => n.name === "CUSTOMER_ACCOUNT");
      const rules = snapshot.edges
        .filter((e) => e.to === table?.id && e.type === "ENFORCES")
        .map((e) => e.from);
      const writers = snapshot.edges
        .filter((e) => e.to === table?.id && (e.type === "WRITES" || e.type === "READS"))
        .map((e) => e.from);
      const ids = [table?.id, ...rules, ...writers].filter(Boolean) as string[];
      return subgraph(
        snapshot,
        ids,
        "rules-for-table",
        "Business rules and programs tied to CUSTOMER_ACCOUNT are in focus. Changing this table affects both enforcement rules and writers.",
        "MATCH (r:BusinessRule)-[:ENFORCES]->(t:Table {name:'CUSTOMER_ACCOUNT'}) OPTIONAL MATCH (p)-[:READS|WRITES]->(t) RETURN r, t, p LIMIT 50",
        "program",
      );
    },
  },
  {
    intent: "field-impact",
    match: /(modify|change|impact).*(field|balance|acct-bal)|components?.*(affected|impact)/i,
    resolve: (snapshot) => {
      const field = snapshot.nodes.find((n) => n.name === "ACCT-BALANCE");
      const related = snapshot.edges
        .filter((e) => e.to === field?.id || e.from === field?.id)
        .flatMap((e) => [e.from, e.to]);
      const ids = [...new Set([field?.id, ...related].filter(Boolean) as string[])];
      return subgraph(
        snapshot,
        ids,
        "field-impact",
        "Modifying ACCT-BALANCE ripples through the programs and rules that read or write this field. Blast Radius mode shows the full upstream and downstream paths.",
        "MATCH (n)-[r]-(f:Field {name:'ACCT-BALANCE'}) RETURN n, r, f LIMIT 50",
        "detail",
      );
    },
  },
  {
    intent: "architecture-overview",
    match: /(overview|architecture|high[- ]level|show\s+(me\s+)?(the\s+)?apps?)/i,
    resolve: (snapshot) => {
      const apps = snapshot.nodes.filter((n) => n.label === "Application").map((n) => n.id);
      const modules = snapshot.nodes.filter((n) => n.label === "Module").map((n) => n.id);
      return subgraph(
        snapshot,
        [...apps, ...modules],
        "architecture-overview",
        "Application and module landscape for the seeded core-banking estate. Zoom deeper to inspect programs and fields.",
        "MATCH (a:Application)-[:CONTAINS]->(m:Module) RETURN a, m LIMIT 50",
        "module",
      );
    },
  },
];

export function answerQuestion(snapshot: GraphSnapshot, question: string): AskResult {
  const trimmed = question.trim();
  for (const pattern of PATTERNS) {
    if (pattern.match.test(trimmed)) {
      return pattern.resolve(snapshot);
    }
  }

  const tokens = trimmed
    .toLowerCase()
    .split(/[^a-z0-9_-]+/)
    .filter((t) => t.length > 2);
  const hits = snapshot.nodes.filter((n) =>
    tokens.some(
      (t) =>
        n.name.toLowerCase().includes(t) ||
        n.businessName?.toLowerCase().includes(t) ||
        n.description.toLowerCase().includes(t),
    ),
  );

  if (hits.length) {
    const ids = hits.slice(0, 12).map((n) => n.id);
    return subgraph(
      snapshot,
      ids,
      "keyword-search",
      `Found ${hits.length} components matching your question. Spotlight shows the strongest name matches.`,
      `MATCH (n) WHERE toLower(n.name) CONTAINS '${tokens[0] ?? ""}' RETURN n LIMIT 50`,
      "program",
    );
  }

  return subgraph(
    snapshot,
    snapshot.nodes.filter((n) => n.label === "Application").map((n) => n.id),
    "fallback-overview",
    "I could not map that question to a precise subgraph, so here is the application overview. Try: “Which programs depend on ACCOUNT-UPDATE?”",
    "MATCH (a:Application) RETURN a LIMIT 50",
    "application",
  );
}

export const SUGGESTED_QUESTIONS = [
  "Which programs depend on the ACCOUNT-UPDATE COBOL module?",
  "Which business rules relate to the CUSTOMER_ACCOUNT table?",
  "What components would be affected by modifying ACCT-BALANCE?",
  "Show me the high-level architecture",
];
