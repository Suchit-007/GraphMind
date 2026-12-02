"use client";

import type { AbstractionLevel } from "@/domain/types";
import { IconLayers } from "./icons";

const LEVELS: Array<{ id: AbstractionLevel; label: string; hint: string }> = [
  { id: "application", label: "Architecture", hint: "Apps & modules" },
  { id: "program", label: "Programs", hint: "Programs & tables" },
  { id: "field", label: "Fields", hint: "Functions & fields" },
];

type Props = {
  level: AbstractionLevel;
  onChange: (level: AbstractionLevel) => void;
};

export function LevelRail({ level, onChange }: Props) {
  return (
    <aside className="level-rail" aria-label="Abstraction levels">
      <div className="level-rail-head">
        <IconLayers className="level-rail-icon" />
        <span>Zoom</span>
      </div>
      <ol className="level-list">
        {LEVELS.map((item, index) => {
          const active = item.id === level;
          return (
            <li key={item.id}>
              <button
                type="button"
                className={active ? "level-btn is-active" : "level-btn"}
                aria-pressed={active}
                onClick={() => onChange(item.id)}
              >
                <span className="level-index">{index + 1}</span>
                <span className="level-copy">
                  <strong>{item.label}</strong>
                  <small>{item.hint}</small>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
