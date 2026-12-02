import { describe, expect, it } from "vitest";
import { computeImpact, expandNeighbors } from "./impact";
import type { GraphSnapshot } from "./types";

const snapshot: GraphSnapshot = {
  nodes: [
    { id: "a", label: "Program", name: "A", description: "", x: 0, y: 0 },
    { id: "b", label: "Program", name: "B", description: "", x: 0, y: 0 },
    { id: "c", label: "Table", name: "C", description: "", x: 0, y: 0 },
    { id: "d", label: "Field", name: "D", description: "", x: 0, y: 0 },
  ],
  edges: [
    { id: "e1", type: "CALLS", from: "a", to: "b" },
    { id: "e2", type: "WRITES", from: "b", to: "c" },
    { id: "e3", type: "CONTAINS", from: "c", to: "d" },
  ],
};

describe("computeImpact", () => {
  it("finds upstream and downstream nodes", () => {
    const impact = computeImpact(snapshot, "b", 3);
    expect(impact).not.toBeNull();
    expect(impact!.upstreamIds).toContain("a");
    expect(impact!.downstreamIds).toEqual(expect.arrayContaining(["c", "d"]));
    expect(impact!.hops.b).toBe(0);
    expect(impact!.hops.c).toBe(1);
  });

  it("returns null for unknown nodes", () => {
    expect(computeImpact(snapshot, "missing")).toBeNull();
  });
});

describe("expandNeighbors", () => {
  it("returns immediate neighbors", () => {
    const result = expandNeighbors(snapshot, "b");
    expect(result.nodeIds.sort()).toEqual(["a", "b", "c"]);
  });
});
