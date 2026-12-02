import { describe, expect, it } from "vitest";
import { answerQuestion } from "./ask";
import { SEED_GRAPH } from "@/data/seed";

describe("answerQuestion", () => {
  it("answers COBOL dependency questions", () => {
    const result = answerQuestion(
      SEED_GRAPH,
      "Which programs depend on the ACCOUNT-UPDATE COBOL module?",
    );
    expect(result.intent).toBe("cobol-dependents");
    expect(result.nodeIds.length).toBeGreaterThan(1);
    expect(result.cypher).toMatch(/ACCOUNT-UPDATE/);
    expect(result.focusLevel).toBe("program");
  });

  it("answers table/rule questions", () => {
    const result = answerQuestion(
      SEED_GRAPH,
      "Which business rules relate to the CUSTOMER_ACCOUNT table?",
    );
    expect(result.intent).toBe("rules-for-table");
    expect(result.nodeIds).toContain(
      SEED_GRAPH.nodes.find((n) => n.name === "CUSTOMER_ACCOUNT")!.id,
    );
  });

  it("answers field impact questions", () => {
    const result = answerQuestion(
      SEED_GRAPH,
      "What components would be affected by modifying ACCT-BALANCE?",
    );
    expect(result.intent).toBe("field-impact");
    expect(result.focusLevel).toBe("detail");
  });
});
