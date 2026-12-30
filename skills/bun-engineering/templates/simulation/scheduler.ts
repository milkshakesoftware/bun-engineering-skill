/** Minimal Mulberry32 + event queue for copy-paste simulation tests. */

export class SeededRandom {
  #state: number;
  constructor(seed: number) {
    this.#state = seed >>> 0;
  }
  next(): number {
    let t = (this.#state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
}

type Ev = { at: number; tie: number; name: string; run: () => void | Promise<void> };

export class Simulation {
  readonly seed: number;
  readonly random: SeededRandom;
  #now: number;
  #queue: Ev[] = [];

  constructor(seed: number, startMs = 0) {
    this.seed = seed;
    this.random = new SeededRandom(seed);
    this.#now = startMs;
  }

  now(): number {
    return this.#now;
  }

  schedule(delayMs: number, name: string, run: () => void | Promise<void>): void {
    this.#queue.push({ at: this.#now + delayMs, tie: this.random.next(), name, run });
    this.#queue.sort((a, b) => a.at - b.at || a.tie - b.tie);
  }

  async runUntilEmpty(): Promise<void> {
    while (this.#queue.length > 0) {
      const next = this.#queue.shift()!;
      this.#now = next.at;
      try {
        await next.run();
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`simulation failed (seed=${this.seed}, event=${next.name}): ${message}`);
      }
    }
  }
}
