# Agent instructions

Before writing or modifying TypeScript in this repository (or any project that installs this skill):

1. Load the **bun-engineering** skill: `skills/bun-engineering/SKILL.md`.
2. Follow its always-on rules (verify, I/O boundaries, injectable ports, reuse-first).
3. Use the decision table before applying property tests, fuzzing, simulation, fault injection, or model checking.
4. Copy templates from `skills/bun-engineering/templates/` rather than inventing harnesses from scratch.
5. Finish with `bun run verify`.

Install into another project:

```bash
npx skills add milkshakesoftware/bun-engineering-skill
```
