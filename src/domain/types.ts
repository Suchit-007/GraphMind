export type NodeKind =
  | "Application"
  | "Module"
  | "Program"
  | "Function"
  | "Field"
  | "Table"
  | "BusinessRule";

export type RelKind =
  | "CONTAINS"
  | "CALLS"
  | "READS"
  | "WRITES"
  | "ENFORCES"
  | "DEPENDS_ON";

export type AbstractionLevel = "application" | "program" | "field";

export type RoleLens = "architect" | "developer" | "analyst";

export interface GraphNode {
  id: string;
  kind: NodeKind;
  name: string;
  description: string;
  businessLabel?: string;
  parentId?: string;
  tags?: string[];
}

export interface GraphEdge {
  id: string;
  kind: RelKind;
  from: string;
  to: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface ImpactResult {
  focusId: string;
  upstream: string[];
  downstream: string[];
  hops: Record<string, number>;
}

export interface AskResult {
  intent: string;
  narration: string;
  cypher: string;
  nodeIds: string[];
  edgeIds: string[];
}
