"use client";

import { SUGGESTED_QUESTIONS } from "@/domain/ask";

interface AskBarProps {
  value: string;
  loading: boolean;
  onChange: (value: string) => void;
  onAsk: (question: string) => void;
}

export function AskBar({ value, loading, onChange, onAsk }: AskBarProps) {
  return (
    <div className="space-y-3">
      <form
        className="panel-shadow flex items-center gap-2 rounded-2xl border border-line/40 bg-panel px-3 py-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) onAsk(value.trim());
        }}
      >
        <label className="sr-only" htmlFor="ask-input">
          Ask GraphMind
        </label>
        <svg
          aria-hidden
          className="h-5 w-5 shrink-0 text-teal"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-4.3-4.3m1.8-5.2a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
          />
        </svg>
        <input
          id="ask-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Ask in plain English — no Cypher required"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-slate-500 outline-none"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="rounded-xl bg-teal px-4 py-2 text-sm font-medium text-white transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Mapping…" : "Ask"}
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => {
              onChange(q);
              onAsk(q);
            }}
            className="rounded-full border border-line/50 bg-white/70 px-3 py-1.5 text-left text-xs text-slate-700 transition hover:border-teal/40 hover:text-ink"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
