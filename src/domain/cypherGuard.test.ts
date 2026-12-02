import { describe, expect, it } from "vitest";
import { guardCypher } from "./cypherGuard";

describe("guardCypher", () => {
  it("allows read-only MATCH RETURN and appends LIMIT", () => {
    const result = guardCypher("MATCH (n:Program) RETURN n");
    expect(result.ok).toBe(true);
    expect(result.query).toMatch(/LIMIT 200$/i);
  });

  it("rejects write operations", () => {
    const result = guardCypher("MATCH (n) DELETE n RETURN n");
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/read-only/i);
  });

  it("caps existing LIMIT values", () => {
    const result = guardCypher("MATCH (n) RETURN n LIMIT 9999", 50);
    expect(result.ok).toBe(true);
    expect(result.query).toMatch(/LIMIT 50$/i);
  });

  it("rejects empty query", () => {
    expect(guardCypher("   ").ok).toBe(false);
  });
});
