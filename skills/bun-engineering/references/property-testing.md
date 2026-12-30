# Property-based testing

**When:** pure logic with algebraic laws — codecs, money, calendars, merges, idempotent handlers.

**Library:** [fast-check](https://github.com/dubzzz/fast-check) (verified with `bun:test`).

## Properties worth writing

| Kind | Example |
| --- | --- |
| Round-trip | `decode(encode(x)) === x` |
| Invariant | balance never negative; set size ≤ capacity |
| Idempotency | `f(f(x)) === f(x)` |
| Commutativity / associativity | `add(a,b) === add(b,a)` |

## Practice

- Start with example tests, then generalize to properties.
- Use `fc.assert(fc.property(...), { numRuns, seed })`.
- On failure, keep the printed counterexample; add it as a regression fixture.
- Include a **negative control**: a planted bug must make a property fail.

Copy [templates/property-testing](../templates/property-testing).
