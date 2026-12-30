# Claude / coding-agent preamble

Load `skills/bun-engineering/SKILL.md` before writing TypeScript.

- Every change needs tests; bug fixes start with a failing regression test.
- Run `bun run verify` (tsc --noEmit, lint, I/O boundary check, bun test --coverage). Bun does not type-check at runtime.
- Keep core pure; inject Clock / Random / Store / Network.
- Prefer existing repo code, then Bun built-ins, then maintained packages; record decisions.
- Do not over-engineer simple CRUD — see the skill decision table.

```bash
npx skills add milkshakesoftware/bun-engineering-skill
```
