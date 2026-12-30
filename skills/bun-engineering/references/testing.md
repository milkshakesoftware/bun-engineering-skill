# Testing requirements

## Rules

1. **Every change has tests.** Behavior without a test is unfinished.
2. **Bug fixes start with a failing regression test.** Reproduce first, then fix, then watch it pass.
3. **One command verifies everything:** `bun run verify`.

## What `verify` must run

| Step | Why |
| --- | --- |
| `tsc --noEmit` (or equivalent) | Bun's runtime does **not** type-check. Types are a separate gate. |
| Lint (`bun lint` preferred on Bun ≥ 1.5) | Catch foot-guns before review. |
| I/O boundary check | Fail the build if core logic calls host I/O. |
| `bun test --coverage` | Deterministic tests with a coverage floor in `bunfig.toml`. |

## Style

- Prefer pure unit tests at the core; adapters get thin contract tests.
- Keep tests fast and seed-stable. No wall-clock sleeps in unit/simulation tests.
- Name negative-control tests clearly (`negative control: …`) when demonstrating that a technique catches a planted bug.
