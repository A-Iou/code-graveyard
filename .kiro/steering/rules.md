# Project Steering Rules

- Keep the haunted-graveyard theme consistent across UI, AI persona and docs.
- Use zero external runtime dependencies — judges must be able to `node server.js` instantly.
- All AI calls go through `/api/epitaph`; never expose API keys to the frontend.
- Scanner must stay fast and shallow (no AST deps); heuristics are acceptable.
- AI epitaphs must be short, theatrical, funny, and mirror the user's language.
