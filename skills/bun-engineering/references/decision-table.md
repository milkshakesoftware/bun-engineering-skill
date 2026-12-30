# Decision table

Use the lightest technique that matches the risk. Advanced testing is not a virtue on its own.

| Code shape | Default tests | Add when… | Technique |
| --- | --- | --- | --- |
| Pure functions, codecs, pricing, parsers with a known grammar | Example-based unit tests | Many edge combinations, algebraic laws | **Property-based testing** |
| Input from network, files, users, or other untrusted sources | Happy-path + a few bad fixtures | Need volume / weird bytes; looking for crashes or non-total handling | **Fuzzing** (start with random-input on Bun; coverage-guided on Node via Jazzer.js if needed) |
| Timeouts, retries, queues, caches with TTL, multi-actor flows | Integration test with fakes | Ordering/timing bugs; “works on my machine” flakes | **Deterministic simulation** |
| RPC, sockets, disk writes, process crashes | Integration test | Must prove behavior under drop/dup/delay/partial write | **Failure injection** |
| Auth sessions, consensus-ish handshakes, rate limiters, lock protocols | Unit tests of transitions | Incorrect states would be severe; state space is finite and critical | **Model checking** (`fc.commands` + exhaustive explorer); escalate to **TLA+** when too large |
| CRUD handlers over a trusted DB with validation | Request/response tests | — | Stop here |

## Anti-patterns

- Property tests for a thin ORM wrapper with no interesting invariants.
- Simulation harness for a single SQL insert.
- Model checking a form validator.
- Coverage-guided fuzzing recommended without verifying the tool runs in the target runtime.
