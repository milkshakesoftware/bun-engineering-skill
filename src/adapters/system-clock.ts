import type { Clock, Timer } from "../ports/clock.ts";

/** Production clock backed by the host. Keep this out of core logic. */
export class SystemClock implements Clock, Timer {
  now(): number {
    return Date.now();
  }

  schedule(delayMs: number, fn: () => void): () => void {
    const handle = setTimeout(fn, delayMs);
    return () => clearTimeout(handle);
  }
}
