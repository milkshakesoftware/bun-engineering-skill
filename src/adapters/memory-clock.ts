import type { Clock, Timer } from "../ports/clock.ts";

/** Controllable clock for tests and deterministic simulation. */
export class MemoryClock implements Clock, Timer {
  #now: number;
  #heap: Array<{ at: number; id: number; fn: () => void }> = [];
  #nextId = 1;

  constructor(startMs = 0) {
    this.#now = startMs;
  }

  now(): number {
    return this.#now;
  }

  schedule(delayMs: number, fn: () => void): () => void {
    const id = this.#nextId++;
    this.#heap.push({ at: this.#now + delayMs, id, fn });
    this.#heap.sort((a, b) => a.at - b.at || a.id - b.id);
    return () => {
      this.#heap = this.#heap.filter((entry) => entry.id !== id);
    };
  }

  /** Advance virtual time and run due timers. */
  advance(byMs: number): void {
    const target = this.#now + byMs;
    while (this.#heap.length > 0) {
      const next = this.#heap[0];
      if (next === undefined || next.at > target) break;
      this.#heap.shift();
      this.#now = next.at;
      next.fn();
    }
    this.#now = target;
  }
}
