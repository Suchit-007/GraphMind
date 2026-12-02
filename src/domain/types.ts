export type NodeLabel =
  | "Application"
  | "Module"
  | "Program"
  | "Function"
  | "Field"
  | "Table"
  | "BusinessRule";

export type RelType =
  | "CONTAINS"
  | "CALLS"
  | "READS"
  | "WRITES"
  | "ENFORCES"
  | "DEPENDS_ON";

export type AbstractionLevel = "application" | "module" | "program" | "detail";

export type RoleLens = "architect" | "developer" | "analyst";

export interface GraphNode {
  id: string;
  label: NodeLabel;
  name: string;
  description: string;
  businessName?: string;
  x: number;
  y: number;
  parentId?: string;
}

export interface GraphEdge {
  id: string;
  type: RelType;
  from: string;
  to: string;
}

export interface GraphSnapshot {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface AskResult {
  intent: string;
  narration: string;
  cypher: string;
  nodeIds: string[];
  edgeIds: string[];
  focusLevel: AbstractionLevel;
}

export interface ImpactResult {
  centerId: string;
  upstreamIds: string[];
  downstreamIds: string[];
  edgeIds: string[];
  hops: Record<string, number>;
}
