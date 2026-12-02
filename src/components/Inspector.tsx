"use client";

import type { GraphNode, ImpactResult, RoleLens } from "@/domain/types";
import { IconBlast } from "./icons";

type Props = {
  node: GraphNode | null;
  impact: ImpactResult | null;
  explanation: string | null;
  lens: RoleLens;
  onLensChange: (lens: RoleLens) => void;
  onBlast: () => void;
  busyBlast: boolean;
};

export function Inspector({
  node,
  impact,
  explanation,
  lens,
  onLensChange,
  onBlast,
  busyBlast,
}: Props) {
  return (
    <aside className="inspector" aria-label="Selection inspector">
      <div className="inspector-section">
        <h2>Lens</h2>
        <div className="lens-row" role="group" aria-label="Role lens">
          {(["architect", "developer", "analyst"] as RoleLens[]).map((item) => (
            <button
              key={item}
              type="button"
              className={lens === item ? "lens-btn is-active" : "lens-btn"}
              aria-pressed={lens === item}
              onClick={() => onLensChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {!node ? (
        <div className="inspector-empty">
          <p>Select a component to inspect dependencies and run blast-radius analysis.</p>
        </div>
      ) : (
        <>
          <div className="inspector-section">
            <h2>{lens === "analyst" && node.businessLabel ? node.businessLabel : node.name}</h2>
            <p className="inspector-kind">{node.kind}</p>
            <p className="inspector-desc">{node.description}</p>
            <button
              type="button"
              className="blast-btn"
              onClick={onBlast}
              disabled={busyBlast}
            >
              <IconBlast className="blast-icon" />
              {busyBlast ? "Tracing…" : "Blast radius"}
            </button>
          </div>

          {explanation ? (
            <div className="inspector-section">
              <h3>AI insight</h3>
              <p className="inspector-desc">{explanation}</p>
            </div>
          ) : null}

          {impact ? (
            <div className="inspector-section">
              <h3>Impact</h3>
              <dl className="impact-stats">
                <div>
                  <dt>Upstream</dt>
                  <dd>{impact.upstream.length}</dd>
                </div>
                <div>
                  <dt>Downstream</dt>
                  <dd>{impact.downstream.length}</dd>
                </div>
              </dl>
            </div>
          ) : null}
        </>
      )}
    </aside>
  );
}
