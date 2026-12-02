# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js App Router + TypeScript + Tailwind; graph canvas via React Flow for reliable progressive expansion; Neo4j Aura optional with in-memory enterprise seed as default so demos never depend on credentials; Vercel AI SDK for NL→Cypher with canned-question fallbacks.

## Users

Primary: enterprise architects, developers, and business analysts exploring application dependencies (COBOL modules, database schemas, business rules) when planning a change. They need answers without writing Cypher.

## Product Purpose

GraphMind makes enterprise knowledge graphs explorable through natural language, semantic-zoom abstraction levels, and visual upstream/downstream impact analysis—so complex Neo4j graphs become understandable instead of overwhelming.

## Positioning

Google Maps for enterprise knowledge graphs: abstraction levels behave like zoom levels, NL answers spotlight a subgraph on the canvas, and selecting a component instantly shows blast-radius impact with an AI explanation. Mechanism a generic dashboard cannot copy: Ask→Spotlight morph + LOD semantic zoom + blast-radius heatmap in one continuous canvas.

## Constraints

- Unisys PS01 brief: interactive graph views, NL exploration, multiple abstraction levels, smart navigation, AI insights, visual impact analysis, live Neo4j integration (sample datasets allowed).
- Never dump thousands of nodes; progressive disclosure is mandatory.
- Read-only Cypher only when AI-generated queries run.
- Inferred under autopilot: demo must run without Neo4j credentials via seeded in-memory graph; Neo4j connects when `NEO4J_*` env vars are present.

## Brand Commitments

- Product name: GraphMind
- Voice: precise, calm, engineering-clear—no hype, no gamification
- Open: visual world to be established in DESIGN.md after first ship

## Accessibility

Keyboard-reachable ask bar and level controls; visible focus; contrast ≥4.5:1 for body text on surfaces.
