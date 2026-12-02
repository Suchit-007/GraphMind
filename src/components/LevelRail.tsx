"use client";

import type { AbstractionLevel } from "@/domain/types";

const LEVELS: Array<{ id: AbstractionLevel; label: string; hint: string }> = [
  { id: "application", label: "Apps", hint: "Estate" },
  { id: "module", label: "Modules", hint: "Systems" },
  { id: "program", label: "Programs", hint: "Code" },
  { id: "detail", label: "Detail", hint: "Fields" },
];

interface LevelRailProps {
  level: AbstractionLevel;
  onChange: (level: AbstractionLevel) => void;
}

export function LevelRail({ level, onChange }: LevelRailProps) {
  return (
    <nav
      aria-label="Abstraction levels"
      className="panel-shadow flex w-full flex-row gap-1 rounded-2xl border border-line/40 bg-panel p-1.5 md:w-28 md:flex-col"
    >
      {LEVELS.map((item, index) => {
        const active = item.id === level;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? "true" : undefined}
            onClick={() => onChange(item.id)}
            className={`rounded-xl px-3 py-2.5 text-left transition ${
              active
                ? "bg-ink text-white"
                : "text-slate-600 hover:bg-white hover:text-ink"
            }`}
          >
            <div className="font-mono text-[10px] tracking-wide opacity-70">
              L{index}
            </div>
            <div className="text-sm font-semibold leading-tight">{item.label}</div>
            <div className={`text-[11px] ${active ? "text-teal-soft" : "text-slate-500"}`}>
              {item.hint}
            </div>
          </button>
        );
      })}
    </nav>
  );
}
