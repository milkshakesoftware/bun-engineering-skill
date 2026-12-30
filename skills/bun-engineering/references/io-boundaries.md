# I/O at the edges

Core modules compute. Adapters talk to the world.

## Forbidden in core

Do not call or import these inside core / domain folders:

- `Date.now`, `new Date()` used as “now”
- `Math.random`, `crypto.getRandomValues`, `crypto.randomUUID`
- `fetch`, WebSocket clients, raw sockets
- `process.env`
- `node:fs` / `fs`, `Bun.file`, `Bun.write`
- `setTimeout`, `setInterval`, `setImmediate`

## Instead

Inject ports: `Clock`, `Random`, `Store`, `Network`, `Timer`. Construct real adapters in `main` / request handlers / workers.

## Enforcement

Ship a checker (see repo `scripts/check-io-boundary.ts`) that scans core paths and **exits non-zero** on matches. Wire it into `bun run verify`. Add a fixture test that proves a deliberate violation is rejected.
