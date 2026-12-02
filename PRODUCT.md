# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js App Router + TypeScript + Tailwind; in-memory knowledge graph with optional Neo4j Aura via env; domain logic covered by Vitest.

## Users

Enterprise architects, developers, and business analysts who need to understand application dependencies (COBOL modules, databases, business rules) without writing Cypher.

## Product Purpose

GraphMind is an AI-assisted knowledge graph explorer. Users ask natural-language questions, navigate multiple abstraction levels, and see upstream/downstream impact — making complex Neo4j enterprise graphs understandable instead of overwhelming.

## Positioning

Semantic zoom is the product: abstraction levels behave like map zoom. Natural-language answers reshape the canvas with spotlight, not just text replies. Blast Radius turns change impact into a visible heatmap.

## Capabilities

- Interactive graph views with progressive disclosure (never dump thousands of nodes)
- Natural-language exploration with canned golden-path fallbacks
- Abstraction levels: Application → Module → Program → Function/Field
- Search, filter, expand neighbors
- AI summaries and impact narration (LLM optional; deterministic insights always available)
- Visual upstream/downstream impact analysis
- Live Neo4j when configured; otherwise seeded in-memory graph for demos

## Constraints

- Unisys Code Red PS01 brief; NDA/IP ownership with Unisys for the hackathon track
- Read-only Cypher only; guarded query runner
- Demo-reliable offline path required

## Accessibility

Keyboard-focusable controls, visible focus rings, contrast ≥ 4.5:1 on body text, labels that name actions.
