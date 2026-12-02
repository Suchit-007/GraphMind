import { describe, expect, it } from "vitest";
import { answerQuestion } from "./ask";
import { enterpriseSeed } from "./seed";

describe("answerQuestion", () => {
  const graph = enterpriseSeed();

  it("finds programs that depend on ACCOUNT-UPDATE", () => {
    const result = answerQuestion(
      graph,
      "Which programs depend on the ACCOUNT-UPDATE COBOL module?",
    );
    expect(result.nodeIds.length).toBeGreaterThan(0);
    expect(result.nodeIds).toContain("mod-account-update");
    expect(result.cypher.toLowerCase()).toContain("match");
    expect(result.narration.length).toBeGreaterThan(20);
  });

  it("finds rules related to ACCOUNT table", () => {
    const result = answerQuestion(
      graph,
      "Which business rules relate to the ACCOUNT database table?",
    );
    expect(result.nodeIds).toContain("tbl-account");
    expect(result.nodeIds.some((id) => id.startsWith("rule-"))).toBe(true);
  });

  it("answers field modification impact", () => {
    const result = answerQuestion(
      graph,
      "Which components would be affected by modifying ACCT-BALANCE?",
    );
    expect(result.nodeIds).toContain("fld-acct-balance");
    expect(result.nodeIds.length).toBeGreaterThan(1);
  });

  it("falls back gracefully for unknown questions", () => {
    const result = answerQuestion(graph, "What is the weather today?");
    expect(result.intent).toBe("overview");
    expect(result.nodeIds.length).toBeGreaterThan(0);
  });
});
