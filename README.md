# bun-engineering-skill

A public Agent Skill that gives coding agents a **standard library of rigorous engineering practices** for TypeScript on Bun: strict verification, I/O at the edges, injectable dependencies, reuse-first decisions, and advanced testing techniques with copy-paste templates.

Inspired by [Nathan Flurry’s note](https://x.com/NathanFlurry/status/2138340690954510644) on how the Blood language ships a skill that pushes agents toward solid software. This repository’s skill text and examples are original.

## Install

```bash
npx skills add milkshakesoftware/bun-engineering-skill
```

Then point agents at the skill via the included snippets in [`AGENTS.md`](AGENTS.md) / [`CLAUDE.md`](CLAUDE.md).

## Layout

```text
skills/bun-engineering/
  SKILL.md                 # concise always-on rules + decision table
  references/              # deep guides per practice
  templates/               # runnable Bun examples agents copy into apps
src/                       # living demonstration library
tests/                     # contract, property, simulation, fault, fuzz, model tests
scripts/check-io-boundary.ts
scripts/verify.ts          # tsc + lint + io-boundary + bun test --coverage
```

## Practices

| Practice | Guide | Template |
| --- | --- | --- |
| Strict testing / `bun run verify` | [testing.md](skills/bun-engineering/references/testing.md) | — |
| I/O at the edges | [io-boundaries.md](skills/bun-engineering/references/io-boundaries.md) | — |
| Replaceable dependencies | [dependencies.md](skills/bun-engineering/references/dependencies.md) | — |
| Reuse first | [reuse-first.md](skills/bun-engineering/references/reuse-first.md) | — |
| Property-based testing | [property-testing.md](skills/bun-engineering/references/property-testing.md) | [templates/property-testing](skills/bun-engineering/templates/property-testing) |
| Deterministic simulation | [simulation.md](skills/bun-engineering/references/simulation.md) | [templates/simulation](skills/bun-engineering/templates/simulation) |
| Failure injection | [failure-injection.md](skills/bun-engineering/references/failure-injection.md) | [templates/failure-injection](skills/bun-engineering/templates/failure-injection) |
| Fuzzing | [fuzzing.md](skills/bun-engineering/references/fuzzing.md) | [templates/fuzzing](skills/bun-engineering/templates/fuzzing) |
| Model checking | [model-checking.md](skills/bun-engineering/references/model-checking.md) | [templates/model-checking](skills/bun-engineering/templates/model-checking) |

Decision table (when **not** to over-engineer): [decision-table.md](skills/bun-engineering/references/decision-table.md).

## Develop / verify

Requires [Bun](https://bun.com) ≥ 1.5.

```bash
bun install
bun run verify
```

`verify` runs:

1. `tsc --noEmit` — Bun’s runtime does not type-check
2. `bun lint`
3. I/O boundary check on `src/core` (fails on `Date.now` / `fetch` / …)
4. `bun test --coverage` with thresholds in `bunfig.toml`

Tests are deterministic (seeded PRNG / virtual clock). Each advanced technique includes a **negative-control** that shows it catches a planted bug. The I/O checker is covered by a fixture that must be rejected.

## License

[MIT](LICENSE) © Milkshake Software
