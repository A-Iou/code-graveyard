# 🪦 Code Graveyard

> *Every codebase has ghosts. This one shows you where they're buried.*

A dev tool disguised as a haunted house. Point Code Graveyard at any repository and watch its dead code, forgotten TODOs, cursed errors and debug leftovers rise as spirits on an interactive graveyard map. Click any grave to summon an AI-written epitaph from the Necromancer of Code.

Built in **one weekend** for **Kiroween 2026** — entering **Costume Contest**, **Tools** and **Visualization**.

## What it does

- **Scans** a real codebase (JS/TS/Python/Java/Go/Rust/C++/...) with zero dependencies
- **Classifies spirits**:
  - 🪦 **Dead Code** — functions defined but never referenced
  - 👻 **Wandering TODO** — TODO / FIXME / HACK markers
  - ⛓️ **Cursed Error** — thrown exceptions / error handlers
  - 🕯️ **Leftover Spirit** — debugger / console.log remnants
- **Visualizes** them as a graveyard map with animated gravestones
- **Writes epitaphs** using an LLM with a "Necromancer of Code" persona — darkly funny, theatrical, and language-aware

## Screenshots

*(live demo screenshot: `docs/screenshot.png` — see video)*

## Example epitaph

> *Here lies `activity-center.js`, line 1 — a bundle so thoroughly minified that even its own mother couldn't recognize it. Died as it lived: mangled beyond grief, suffocated under `var e` and `function(e,t,a)` like a body under too many blankets.*

## Built with Kiro

This project was developed spec-first in **Kiro IDE**:

- `.kiro/specs/code-graveyard/` — requirements → design → tasks, iterated with Kiro agents
- `.kiro/hooks/` — hook specs for auto-syncing docs when specs change
- `.kiro/steering/rules.md` — project rules that kept the horror theme and zero-dependency constraint consistent across every agent session

Kiro helped turn a rough "graveyard" idea into a working scanner + LLM pipeline + themed UI in a single sitting, using specs to keep scope tight and hooks to keep docs aligned.

## Quick start

```bash
git clone <repo> && cd code-graveyard
cp .env.example .env      # optional: put an OpenAI-compatible key for AI epitaphs
node server.js
# open http://localhost:3000
```

Leave the repo path empty to scan this project, or type any absolute path to haunt another codebase.

**Zero runtime dependencies.** The only "external" thing is an OpenAI-compatible chat endpoint for epitaphs; without a key the Necromancer falls back to spooky canned lines.

## Tech

- Node.js built-ins only (`http`, `fs`, `path`)
- Vanilla HTML/CSS/JS frontend
- OpenAI-compatible `/chat/completions` (Qiniu Conatus free / local gateway fallback)

## License

MIT
