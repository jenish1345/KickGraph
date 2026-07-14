# KickGraph UI

Frontend for **KickGraph — Semantic Football Intelligence System**.

Built with Next.js 14 (App Router), Tailwind CSS, and Framer Motion.

## Stack

- **Framework** — Next.js 14 (App Router, static export)
- **Styling** — Tailwind CSS v4
- **Animations** — Framer Motion
- **Graph rendering** — HTML5 Canvas (custom)
- **Typography** — Space Grotesk · Inter · JetBrains Mono
- **Icons** — Lucide React

## Pages

| Route | Description |
|---|---|
| `/` | Landing page with animated knowledge graph hero |
| `/graph` | Interactive graph explorer |
| `/players` | Player profiles and stats |
| `/clubs` | Club overview |
| `/scouting` | Scouting engine with ranked recommendations |
| `/sparql` | SPARQL playground with syntax highlighting |
| `/analytics` | Animated dashboards and charts |
| `/ai` | Natural language → SPARQL AI assistant |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

## Design System

- Background `#0B0F14` — dark navy
- Surface `#131A22`
- Cards `rgba(24,31,42,0.75)` — glassmorphism
- Players `#3B82F6` — blue
- Clubs `#0D9488` — teal (hub nodes, larger)
- Leagues `#F59E0B` — gold
- Managers `#EF4444` — red
- Nations `#22C55E` — green
