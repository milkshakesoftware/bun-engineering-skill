# Failure injection

**When:** networked or durable code that must survive drops, duplicates, delays, partial writes, or process crashes.

## Wrappers

Wrap `Network` / `Store` adapters with a policy object driven by injected `Random`:

| Fault | Effect |
| --- | --- |
| Timeout / delay | Await virtual delay before delivery |
| Drop | Swallow send |
| Duplicate | Deliver twice |
| Partial write | Persist/send a prefix then throw (crash) |

## Practice

- Policies are data; seeds make fault sequences replayable.
- Pair with deterministic simulation when timing matters.
- Negative control: a client that assumes reliable delivery must fail under `dropRate: 1`.

Copy [templates/failure-injection](../templates/failure-injection).
