const FORBIDDEN =
  /\b(CREATE|MERGE|DELETE|DETACH|SET|REMOVE|DROP|LOAD\s+CSV|CALL\s+dbms|CALL\s+apoc\.|FOREACH)\b/i;

export interface GuardResult {
  ok: boolean;
  reason?: string;
  query?: string;
}

export function guardCypher(raw: string, maxLimit = 200): GuardResult {
  const query = raw.trim().replace(/;+\s*$/g, "");
  if (!query) {
    return { ok: false, reason: "Empty query" };
  }
  if (FORBIDDEN.test(query)) {
    return { ok: false, reason: "Only read-only MATCH/RETURN queries are allowed" };
  }
  if (!/^\s*(MATCH|OPTIONAL\s+MATCH|WITH|UNWIND|RETURN)\b/i.test(query)) {
    return { ok: false, reason: "Query must start with MATCH or RETURN" };
  }
  if (!/\bRETURN\b/i.test(query)) {
    return { ok: false, reason: "Query must include RETURN" };
  }

  let limited = query;
  if (!/\bLIMIT\s+\d+/i.test(limited)) {
    limited = `${limited} LIMIT ${maxLimit}`;
  } else {
    limited = limited.replace(/\bLIMIT\s+(\d+)/i, (_, n: string) => {
      const value = Math.min(Number(n), maxLimit);
      return `LIMIT ${value}`;
    });
  }

  return { ok: true, query: limited };
}
