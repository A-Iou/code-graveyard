# Requirements: Code Graveyard

## Feature: Repo Scanning
The tool MUST statically scan a user-supplied repository path and classify code artifacts as "spirits".

### Acceptance Criteria
- Accept an absolute path (or default to this project)
- Skip node_modules/.git/build dirs and this tool's own infra files
- Detect: TODO/FIXME/HACK, thrown errors, debugger/console leftovers, unreferenced functions
- Return JSON with filesScanned count and a spirits array

## Feature: Graveyard Visualization
The tool MUST display spirits as an interactive haunted graveyard.

### Acceptance Criteria
- Each spirit renders as a themed gravestone (icon, label, file:line, snippet)
- Different spirit kinds have distinct icons/colors
- Clicking a gravestone opens an AI-written epitaph

## Feature: AI Epitaphs
The tool MUST generate a spooky, funny epitaph per spirit via an LLM.

### Acceptance Criteria
- POST /api/epitaph calls an OpenAI-compatible endpoint with "Necromancer of Code" persona
- Fallback chain: primary free API -> local gateway -> canned epitaph
- Response is language-aware and under ~100 words
