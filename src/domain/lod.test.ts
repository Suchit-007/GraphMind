import { describe, expect, it } from "vitest";
import { filterByLevel, kindsForLevel } from "./lod";
import type { GraphData } from "./types";

const sample: GraphData = {
  nodes: [
    {
      id: "app-core",
      kind: "Application",
      name: "Core Banking",
      description: "Core ledger",
    },
    {
      id: "mod-acct",
      kind: "Module",
      name: "ACCOUNT-UPDATE",
      description: "COBOL module",
      parentId: "app-core",
    },
    {
      id: "prog-post",
      kind: "Program",
      name: "POST-TXN",
      description: "Posts transactions",
      parentId: "mod-acct",
    },
    {
      id: "fn-validate",
      kind: "Function",
      name: "VALIDATE-AMOUNT",
      description: "Validates amount",
      parentId: "prog-post",
    },
    {
      id: "fld-bal",
      kind: "Field",
      name: "ACCT-BALANCE",
      description: "Account balance field",
      parentId: "fn-validate",
    },
    {
      id: "tbl-acct",
      kind: "Table",
      name: "ACCOUNT",
      description: "Account table",
    },
    {
      id: "rule-kyc",
      kind: "BusinessRule",
      name: "KYC-CHECK",
      description: "Know your customer",
    },
  ],
  edges: [
    {
      id: "e1",
      kind: "CONTAINS",
      from: "app-core",
      to: "mod-acct",
    },
    {
      id: "e2",
      kind: "CONTAINS",
      from: "mod-acct",
      to: "prog-post",
    },
    {
      id: "e3",
      kind: "WRITES",
      from: "prog-post",
      to: "tbl-acct",
    },
  ],
};

describe("kindsForLevel", () => {
  it("returns application-level kinds", () => {
    expect(kindsForLevel("application")).toEqual([
      "Application",
      "Module",
      "BusinessRule",
    ]);
  });

  it("returns program-level kinds", () => {
    expect(kindsForLevel("program")).toContain("Program");
    expect(kindsForLevel("program")).toContain("Table");
  });

  it("returns field-level kinds", () => {
    expect(kindsForLevel("field")).toContain("Field");
    expect(kindsForLevel("field")).toContain("Function");
  });
});

describe("filterByLevel", () => {
  it("keeps only application abstraction nodes and linking edges", () => {
    const view = filterByLevel(sample, "application");
    expect(view.nodes.every((n) => ["Application", "Module", "BusinessRule"].includes(n.kind))).toBe(
      true,
    );
    expect(view.nodes.some((n) => n.id === "app-core")).toBe(true);
    expect(view.nodes.some((n) => n.id === "fld-bal")).toBe(false);
  });

  it("includes programs at program level", () => {
    const view = filterByLevel(sample, "program");
    expect(view.nodes.some((n) => n.id === "prog-post")).toBe(true);
    expect(view.nodes.some((n) => n.id === "fld-bal")).toBe(false);
  });

  it("includes fields at field level", () => {
    const view = filterByLevel(sample, "field");
    expect(view.nodes.some((n) => n.id === "fld-bal")).toBe(true);
  });
});
