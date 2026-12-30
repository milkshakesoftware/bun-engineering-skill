---
name: bun-engineering
description: Rigorous TypeScript engineering on Bun — strict verify (tsc + lint + coverage), I/O at the edges, injectable ports, reuse-first decisions, property tests, deterministic simulation, fault injection, fuzzing, and model checking. Use when writing or reviewing TypeScript/Bun code, adding tests, designing modules, or choosing advanced testing techniques.
---

# Bun Engineering

Standard library of engineering practices for TypeScript on Bun. Read the matching reference before applying a technique; copy templates from this skill into the target repo.

## Always

1. **Verify** — every change has tests; bug fixes start with a failing regression test; ship only after `bun run verify` (typecheck + lint + I/O boundary + `bun test --coverage`). Bun does **not** type-check at runtime — use `tsc --noEmit`.
2. **I/O at the edges** — core logic is pure. No `Date.now`, `Math.random`, `fetch`, `process.env`, `fs`, timers, or equivalent inside core. Enforce with a checker that fails the build. See [references/io-boundaries.md](references/io-boundaries.md).
3. **Replaceable dependencies** — inject small ports (`Clock`, `Random`, `Store`, `Network`) with real + in-memory adapters sharing one contract test suite. See [references/dependencies.md](references/dependencies.md).
4. **Reuse first** — search repo → Bun/built-ins → maintained packages; record the decision. See [references/reuse-first.md](references/reuse-first.md).

## Choose the technique (do not over-engineer CRUD)

| Situation | Required technique | Reference | Template |
| --- | --- | --- | --- |
| Pure transforms, codecs, money/math | Property-based tests | [property-testing.md](references/property-testing.md) | [templates/property-testing](templates/property-testing) |
| Untrusted bytes / parsers / borders | Fuzzing (random-input; coverage-guided only if verified) | [fuzzing.md](references/fuzzing.md) | [templates/fuzzing](templates/fuzzing) |
| Concurrent, networked, or timing-sensitive | Deterministic simulation + fault injection | [simulation.md](references/simulation.md), [failure-injection.md](references/failure-injection.md) | [templates/simulation](templates/simulation), [templates/failure-injection](templates/failure-injection) |
| Critical state machines / protocols | Model checking (`fc.commands` + exhaustive explorer; TLA+ if needed) | [model-checking.md](references/model-checking.md) | [templates/model-checking](templates/model-checking) |
| Simple CRUD with trusted inputs | Unit/integration tests only — skip the advanced row | [testing.md](references/testing.md) | — |

Full decision notes: [references/decision-table.md](references/decision-table.md).

## Workflow

1. Load this skill before writing TypeScript.
2. Add or extend a regression test first when fixing a bug.
3. Keep new core code free of host I/O; put adapters under an edge folder.
4. Copy the relevant template; keep seeds/failures replayable.
5. Run `bun run verify` before claiming done.
