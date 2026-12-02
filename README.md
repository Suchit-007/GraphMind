# GraphMind

Unisys Code Red 2026 — PS01 Intelligent Knowledge Graph Visualization.

Ask enterprise dependency questions in plain English, navigate by semantic zoom (App → Module → Program → Detail), and inspect upstream/downstream blast radius — without writing Cypher.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

By default GraphMind loads a seeded core-banking knowledge graph in memory (no Neo4j required). Optional Neo4j Aura credentials go in `.env.local` — see `.env.example`.

## Scripts

- `npm run dev` — local explorer
- `npm test` — domain TDD suite (cypher guard, LOD, impact, ask)
- `npm run build` — production build

## Golden-path demo

1. Open the module-level map
2. Ask: **Which programs depend on the ACCOUNT-UPDATE COBOL module?**
3. Spotlight morphs; open the Trust strip for generated Cypher
4. Select a node → **Show blast radius**
5. Toggle Architect / Developer / Analyst lens

## Stack

Next.js · TypeScript · Tailwind · Vitest · optional Neo4j driver
