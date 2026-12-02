"use client";

import { useState } from "react";
import { IconChevron } from "./icons";

type Props = {
  cypher: string | null;
  source: string | null;
};

export function TrustStrip({ cypher, source }: Props) {
  const [open, setOpen] = useState(false);
  if (!cypher) return null;

  return (
    <div className="trust-strip">
      <button
        type="button"
        className="trust-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>Generated Cypher · {source === "neo4j" ? "live Neo4j" : "seed graph"}</span>
        <IconChevron
          className={open ? "trust-chevron is-open" : "trust-chevron"}
        />
      </button>
      {open ? <pre className="trust-code">{cypher}</pre> : null}
    </div>
  );
}
