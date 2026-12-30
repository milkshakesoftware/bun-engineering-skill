# Fuzzing parsers and input boundaries

## Be honest about the two kinds

| Kind | What it does | Bun status |
| --- | --- | --- |
| **Random-input fuzzing** | Feeds arbitrary bytes/strings from a PRNG or property library; looks for throws, hangs, or invariant breaks | **Works on Bun** via `fast-check` (`fc.uint8Array`, `fc.string`) or a tiny custom loop |
| **Coverage-guided fuzzing** | Mutates inputs using runtime coverage feedback (libFuzzer-style) to reach new branches | **[Jazzer.js](https://github.com/CodeIntelligenceTesting/jazzer.js)** — Node.js / libFuzzer based. **Not verified as Bun-native.** Use in a Node job if you need it; do not claim Bun support without re-verifying |

## Practice on Bun

1. Parser/decoder must be **total** for fuzzing: return structured errors, do not throw on bad input (throws for programmer mistakes are fine).
2. Property: “for all byte arrays, `parse` returns ok or error and never throws.”
3. Round-trip valid encodings separately.
4. Negative control: a buggy parser that throws or accepts illegal sizes must be detected.

## Optional Node escalation

If random-input fuzzing plateaus and the parser is security-sensitive, add a Node CI job with `@jazzer.js/core`. Document that job as Node-only in `DECISIONS.md`.

Copy [templates/fuzzing](../templates/fuzzing).
