# Reuse first

Before adding a dependency or writing a new helper, search in order:

1. **This repository** — existing ports, utils, templates.
2. **Bun / language built-ins** — `bun:test`, `bun lint`, `Bun.file` at the edge, Web APIs.
3. **Maintained packages** — prefer well-known, typed, actively released libraries.

## Record the decision

Append a row to `DECISIONS.md` (or the project equivalent):

| Need | Candidates | Decision | Why |
| --- | --- | --- | --- |
| Property tests | hand-rolled; fast-check | fast-check | works with bun:test; `fc.commands` |

Skip new packages when a 20-line seeded PRNG or memory clock will do.
