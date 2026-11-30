# Design: Code Graveyard

## Architecture
- `scanner.js`: zero-dep recursive scanner with regex heuristics
- `server.js`: zero-dep Node HTTP server; endpoints /api/scan, /api/epitaph, /api/health
- Frontend: static index.html + style.css + app.js; graveyard grid + epitaph modal
- LLM: OpenAI-compatible /chat/completions, configurable base URL/key/model via .env

## Spirit Taxonomy
| Kind | Icon | Trigger |
|---|---|---|
| dead-code stub | 🪦 | function defined, referenced <=1 time |
| TODO ghost | 👻 | TODO/FIXME/HACK/XXX |
| error curse | ⛓️ | throw new / raise / except |
| debug wisp | 🕯️ | debugger / console.log |

## Fallback chain for epitaphs
1. Qiniu Conatus free (qiniu/conatus-free, rate-limit prone)
2. Local DSH WorkBuddy gateway (account rotation)
3. Canned spooky one-liners
