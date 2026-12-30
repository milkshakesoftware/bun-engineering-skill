import { SeededRandom } from "../adapters/seeded-random.ts";
import { MemoryClock } from "../adapters/memory-clock.ts";

type Queued = {
  readonly at: number;
  readonly tie: number;
  readonly name: string;
  readonly run: () => void | Promise<void>;
};

export type SimulationFailure = {
  readonly seed: number;
  readonly message: string;
  readonly eventName: string;
};

/**
 * Seeded discrete-event scheduler controlling time, randomness, and event order.
 * On failure, include `seed` in the error so the run is replayable.
 */
export class Simulation {
  readonly seed: number;
  readonly random: SeededRandom;
  readonly clock: MemoryClock;
  #queue: Queued[] = [];

  constructor(seed: number, startMs = 0) {
    this.seed = seed;
    this.random = new SeededRandom(seed);
    this.clock = new MemoryClock(startMs);
  }

  schedule(delayMs: number, name: string, run: () => void | Promise<void>): void {
    // Capture tie-break at schedule time so Array.sort stays deterministic.
    const tie = this.random.next();
    this.#queue.push({ at: this.clock.now() + delayMs, tie, name, run });
    this.#queue.sort((a, b) => a.at - b.at || a.tie - b.tie);
  }

  /** Deliver a message with a jittered delay drawn from the seeded RNG. */
  deliver(
    name: string,
    run: () => void | Promise<void>,
    jitterMs: { min: number; max: number } = { min: 0, max: 10 },
  ): void {
    const delay = this.random.int(jitterMs.min, jitterMs.max);
    this.schedule(delay, name, run);
  }

  async runUntilEmpty(maxSteps = 10_000): Promise<void> {
    let steps = 0;
    while (this.#queue.length > 0) {
      if (++steps > maxSteps) {
        throw this.fail("max steps exceeded", "scheduler");
      }
      const next = this.#queue.shift();
      if (!next) break;
      const delta = Math.max(0, next.at - this.clock.now());
      this.clock.advance(delta);
      try {
        await next.run();
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw this.fail(message, next.name);
      }
    }
  }

  fail(message: string, eventName: string): Error {
    const detail: SimulationFailure = { seed: this.seed, message, eventName };
    return new Error(
      `simulation failed (seed=${detail.seed}, event=${detail.eventName}): ${detail.message}`,
    );
  }
}

/** Parse a seed out of a simulation error message for replay. */
export function parseSeed(errorMessage: string): number | undefined {
  const match = /seed=(\d+)/.exec(errorMessage);
  return match ? Number(match[1]) : undefined;
}
