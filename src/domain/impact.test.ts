import { describe, expect, it } from "vitest";
import { computeImpact } from "./impact";
import type { GraphData } from "./types";

const graph: GraphData = {
  nodes: [
    { id: "a", kind: "Program", name: "A", description: "" },
    { id: "b", kind: "Program", name: "B", description: "" },
    { id: "c", kind: "Table", name: "C", description: "" },
    { id: "d", kind: "Field", name: "D", description: "" },
  ],
  edges: [
    { id: "e1", kind: "CALLS", from: "a", to: "b" },
    { id: "e2", kind: "WRITES", from: "b", to: "c" },
    { id: "e3", kind: "DEPENDS_ON", from: "c", to: "d" },
  ],
};

describe("computeImpact", () => {
  it("finds upstream and downstream from a focus node", () => {
    const impact = computeImpact(graph, "b");
    expect(impact.upstream).toContain("a");
    expect(impact.downstream).toEqual(expect.arrayContaining(["c", "d"]));
    expect(impact.hops.a).toBe(1);
    expect(impact.hops.c).toBe(1);
    expect(impact.hops.d).toBe(2);
  });

  it("returns empty neighborhoods for unknown ids", () => {
    const impact = computeImpact(graph, "missing");
    expect(impact.upstream).toEqual([]);
    expect(impact.downstream).toEqual([]);
  });

  it("respects hop limits", () => {
    const impact = computeImpact(graph, "a", 1);
    expect(impact.downstream).toContain("b");
    expect(impact.downstream).not.toContain("d");
  });
});
