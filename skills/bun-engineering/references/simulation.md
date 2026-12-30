# Deterministic simulation testing

**When:** concurrency, messaging, retries, caches with TTL, multi-actor workflows.

## Idea

Replace wall-clock time and entropy with a **seeded scheduler**:

- Virtual `Clock` / `Timer`
- Seeded `Random`
- Explicit event queue (message delivery order derived from the seed)

Every failure message **must include the seed**. Re-running with that seed replays the same schedule.

## Practice

1. Drive actors only through ports.
2. Schedule messages with jitter from the seeded RNG.
3. Assert invariants after `runUntilEmpty()`.
4. Negative control: a buggy deduper / race must fail an invariant under some seed.

Copy [templates/simulation](../templates/simulation).
