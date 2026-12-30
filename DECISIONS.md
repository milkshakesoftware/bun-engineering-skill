# Dependency decisions

Record look-before-you-leap choices here (or in the consuming repo's equivalent).
Order of search: **this repo → Bun / standard built-ins → maintained packages**.

| Need | Candidates considered | Decision | Why |
| --- | --- | --- | --- |
| Property-based testing | hand-rolled generators; fast-check; Hypothesis (Python) | **fast-check** | Mature, works with `bun:test`, model-based `fc.commands` support |
| PRNG for simulation | `Math.random`; `crypto`; Mulberry32 | **Mulberry32 in-repo** (`SeededRandom`) | Tiny, seed-stable, no package needed |
| Virtual clock | Sinon fake timers; custom `MemoryClock` | **MemoryClock in-repo** | Explicit, no global patching |
| Lint | ESLint; oxlint; Bun lint | **`bun lint`** | Built into Bun 1.5+, zero install |
| Typecheck | Bun runtime; `tsc --noEmit` | **`tsc --noEmit`** | Bun does not type-check at runtime |
| Coverage-guided fuzzing | random `Uint8Array` fuzz; Jazzer.js | **random fuzz in Bun CI**; **Jazzer.js optional on Node** | Jazzer.js is Node/libFuzzer-based; not verified as Bun-native |
| Exhaustive model check | custom BFS; TLA+ | **in-repo `explore()`**; escalate to TLA+ | Enough for tiny FSMs; TLA+ when state space grows |
