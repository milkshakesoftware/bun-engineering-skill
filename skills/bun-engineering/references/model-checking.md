# Model checking

**When:** critical state machines and protocols (sessions, locks, rate limiters, handshakes) where a bad state is severe.

## Two layers

1. **fast-check model-based tests (`fc.commands`)** — random sequences of commands against a model vs a real implementation. Great for “bucket never negative,” “set size ≤ capacity.”
2. **Exhaustive state-space explorer (TypeScript)** — BFS over a finite FSM with an invariant. Ship a tiny `explore()` helper for small machines.
3. **TLA+ (optional escalation)** — when the state space, fairness, or concurrency exceeds what you will honestly explore in TypeScript. Point humans at a `.tla` spec; do not pretend a 20-line BFS replaces TLC for large protocols.

## Practice

- Encode illegal states in the model so invariant violations are obvious.
- Negative control: a buggy transition or `buggyTryTake` must violate an invariant.
- Keep machines small; if you need symmetry reduction or liveness, escalate to TLA+.

Copy [templates/model-checking](../templates/model-checking).
