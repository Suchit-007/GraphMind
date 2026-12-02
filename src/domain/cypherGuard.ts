const FORBIDDEN =
  /\b(CREATE|MERGE|DELETE|DETACH|SET|REMOVE|DROP|LOAD\s+CSV|CALL\s+\{|FOREACH|apoc\.|dbms\.|WRITE)\b/i;

export class CypherGuardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CypherGuardError";
  }
}

export function assertReadOnlyCypher(cypher: string): string {
  const cleaned = cypher.trim();
  if (!cleaned) {
    throw new CypherGuardError("Cypher query is empty.");
  }
  if (cleaned.includes(";")) {
    throw new CypherGuardError("Multiple Cypher statements are not allowed.");
  }
  if (FORBIDDEN.test(cleaned)) {
    throw new CypherGuardError(
      "Only read-only MATCH/RETURN Cypher is permitted.",
    );
  }
  if (!/\bMATCH\b/i.test(cleaned) || !/\bRETURN\b/i.test(cleaned)) {
    throw new CypherGuardError("Query must include MATCH and RETURN.");
  }
  return cleaned;
}
