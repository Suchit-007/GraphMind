# GraphMind

AI-assisted knowledge graph explorer for **Unisys PS01 — Intelligent Knowledge Graph Visualization** (Code Red 2026).

Explore enterprise application relationships (COBOL modules, programs, tables, business rules, fields) with:

- Natural-language ask → spotlight morph
- Semantic zoom (Architecture → Programs → Fields)
- Blast-radius upstream/downstream impact
- Role lenses (architect / developer / analyst)
- Trust strip with generated Cypher
- Live Neo4j when configured; otherwise a rich in-memory seed graph

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test        # domain TDD suite
npm run build   # production build
```

## Optional Neo4j

Copy `.env.example` to `.env.local` and set Aura credentials. Without them, GraphMind runs fully on the seeded enterprise graph.

## Demo path

1. Ask: *Which programs depend on the ACCOUNT-UPDATE COBOL module?*
2. Zoom to Programs / Fields
3. Select `ACCT-BALANCE` → **Blast radius**
4. Open the Trust strip for generated Cypher
5. Toggle Analyst lens for business labels
