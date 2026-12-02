import neo4j, { type Driver } from "neo4j-driver";
import type { GraphData, GraphEdge, GraphNode, NodeKind, RelKind } from "@/domain/types";

let driver: Driver | null = null;

export function neo4jConfigured(): boolean {
  return Boolean(
    process.env.NEO4J_URI &&
      process.env.NEO4J_USERNAME &&
      process.env.NEO4J_PASSWORD,
  );
}

export function getDriver(): Driver | null {
  if (!neo4jConfigured()) return null;
  if (!driver) {
    driver = neo4j.driver(
      process.env.NEO4J_URI!,
      neo4j.auth.basic(
        process.env.NEO4J_USERNAME!,
        process.env.NEO4J_PASSWORD!,
      ),
    );
  }
  return driver;
}

export async function fetchSubgraphFromNeo4j(
  cypher: string,
): Promise<GraphData | null> {
  const d = getDriver();
  if (!d) return null;

  const session = d.session({
    database: process.env.NEO4J_DATABASE || "neo4j",
    defaultAccessMode: neo4j.session.READ,
  });

  try {
    const result = await session.run(cypher);
    const nodes = new Map<string, GraphNode>();
    const edges = new Map<string, GraphEdge>();

    for (const record of result.records) {
      for (const key of record.keys) {
        const value = record.get(key);
        collectNeo4jValue(value, nodes, edges);
      }
    }

    return { nodes: [...nodes.values()], edges: [...edges.values()] };
  } finally {
    await session.close();
  }
}

function collectNeo4jValue(
  value: unknown,
  nodes: Map<string, GraphNode>,
  edges: Map<string, GraphEdge>,
) {
  if (!value || typeof value !== "object") return;

  if (Array.isArray(value)) {
    for (const item of value) collectNeo4jValue(item, nodes, edges);
    return;
  }

  const v = value as {
    identity?: { toString(): string };
    labels?: string[];
    properties?: Record<string, unknown>;
    type?: string;
    start?: { toString(): string };
    end?: { toString(): string };
    segments?: unknown[];
    startNode?: unknown;
    endNode?: unknown;
  };

  if (v.labels && v.properties) {
    const id =
      String(v.properties.id ?? v.identity?.toString() ?? crypto.randomUUID());
    const kind = (v.labels[0] || "Program") as NodeKind;
    nodes.set(id, {
      id,
      kind,
      name: String(v.properties.name ?? id),
      description: String(v.properties.description ?? ""),
      businessLabel: v.properties.businessLabel
        ? String(v.properties.businessLabel)
        : undefined,
      parentId: v.properties.parentId
        ? String(v.properties.parentId)
        : undefined,
    });
    return;
  }

  if (v.type && v.start && v.end) {
    const id = String(v.identity?.toString() ?? `${v.start}-${v.type}-${v.end}`);
    edges.set(id, {
      id,
      kind: v.type as RelKind,
      from: v.start.toString(),
      to: v.end.toString(),
    });
    return;
  }

  if (v.segments) {
    collectNeo4jValue(v.startNode, nodes, edges);
    collectNeo4jValue(v.endNode, nodes, edges);
    collectNeo4jValue(v.segments, nodes, edges);
  }
}
