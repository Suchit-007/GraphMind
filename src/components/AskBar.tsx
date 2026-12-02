"use client";

import { useState, type FormEvent } from "react";
import { SUGGESTED_QUESTIONS } from "@/domain/ask";
import { IconSearch, IconSpark } from "./icons";

type Props = {
  busy: boolean;
  onAsk: (question: string) => Promise<void> | void;
};

export function AskBar({ busy, onAsk }: Props) {
  const [value, setValue] = useState("");

  async function submit(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setValue(q);
    await onAsk(q);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit(value);
  }

  return (
    <section className="ask-shell" aria-label="Natural language exploration">
      <form className="ask-bar" onSubmit={handleSubmit}>
        <IconSearch className="ask-icon" />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ask the graph — modules, rules, fields, impact…"
          aria-label="Ask a natural language question"
          disabled={busy}
        />
        <button type="submit" className="ask-submit" disabled={busy || !value.trim()}>
          <IconSpark className="ask-submit-icon" />
          {busy ? "Mapping…" : "Ask"}
        </button>
      </form>
      <div className="ask-suggestions">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            className="ask-chip"
            onClick={() => void submit(q)}
            disabled={busy}
          >
            {q}
          </button>
        ))}
      </div>
    </section>
  );
}
