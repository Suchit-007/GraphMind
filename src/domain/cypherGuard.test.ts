import { describe, expect, it } from "vitest";
import { assertReadOnlyCypher, CypherGuardError } from "./cypherGuard";

describe("assertReadOnlyCypher", () => {
  it("allows MATCH RETURN queries", () => {
    expect(() =>
      assertReadOnlyCypher(
        "MATCH (p:Program)-[:DEPENDS_ON]->(m:Module) RETURN p, m LIMIT 25",
      ),
    ).not.toThrow();
  });

  it("rejects CREATE", () => {
    expect(() => assertReadOnlyCypher("CREATE (n:Hack)")).toThrow(
      CypherGuardError,
    );
  });

  it("rejects DELETE", () => {
    expect(() =>
      assertReadOnlyCypher("MATCH (n) DELETE n"),
    ).toThrow(CypherGuardError);
  });

  it("rejects MERGE and SET", () => {
    expect(() =>
      assertReadOnlyCypher("MERGE (n:X {id:1}) SET n.ok = true"),
    ).toThrow(CypherGuardError);
  });

  it("rejects multiple statements", () => {
    expect(() =>
      assertReadOnlyCypher("MATCH (n) RETURN n; MATCH (m) RETURN m"),
    ).toThrow(CypherGuardError);
  });

  it("rejects empty cypher", () => {
    expect(() => assertReadOnlyCypher("   ")).toThrow(CypherGuardError);
  });
});
