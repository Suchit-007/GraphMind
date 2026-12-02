import { describe, expect, it } from "vitest";
import { filterByLevel, labelsForLevel, nextLevel } from "./lod";
import type { GraphEdge, GraphNode } from "./types";

const nodes: GraphNode[] = [
  {
    id: "app1",
    label: "Application",
    name: "Core Banking",
    description: "",
    x: 0,
    y: 0,
  },
  {
    id: "mod1",
    label: "Module",
    name: "Accounts",
    description: "",
    x: 0,
    y: 0,
    parentId: "app1",
  },
  {
    id: "prog1",
    label: "Program",
    name: "ACCUPD",
    description: "",
    x: 0,
    y: 0,
    parentId: "mod1",
  },
  {
    id: "fn1",
    label: "Function",
    name: "VALIDATE",
    description: "",
    x: 0,
    y: 0,
    parentId: "prog1",
  },
];

const edges: GraphEdge[] = [
  { id: "e1", type: "CONTAINS", from: "app1", to: "mod1" },
  { id: "e2", type: "CONTAINS", from: "mod1", to: "prog1" },
  { id: "e3", type: "CONTAINS", from: "prog1", to: "fn1" },
];

describe("lod", () => {
  it("exposes application labels only at top level", () => {
    expect(labelsForLevel("application")).toEqual(["Application"]);
  });

  it("filters nodes and edges by abstraction level", () => {
    const result = filterByLevel(nodes, edges, "module");
    expect(result.nodes.map((n) => n.id).sort()).toEqual(["app1", "mod1"]);
    expect(result.edges.map((e) => e.id)).toEqual(["e1"]);
  });

  it("advances to the next level", () => {
    expect(nextLevel("application")).toBe("module");
    expect(nextLevel("detail")).toBeNull();
  });
});
