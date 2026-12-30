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
 *
 * Actors may `await sim.sleep(ms)` (or `sim.clock.schedule`) without stalling the
 * loop: the run pump keeps dispatching queued virtual events while promises are
 * in flight.
 */
export class Simulation {
  readonly seed: number;
  readonly random: SeededRandom;
  readonly clock: MemoryClock;
  #queue: Queued[] = [];
  #tieSeq = 0;

  constructor(seed: number, startMs = 0) {
    this.seed = seed;
    this.random = new SeededRandom(seed);
    this.clock = new MemoryClock(startMs);

    // Bridge Timer.schedule onto the sim queue so awaiting a clock timer
    // cannot deadlock the pump (advance still fires the MemoryClock callback).
    const clockSchedule = this.clock.schedule.bind(this.clock);
    this.clock.schedule = (delayMs: number, fn: () => void) => {
      const cancel = clockSchedule(delayMs, fn);
      this.#enqueue(this.clock.now() + delayMs, "clock-timer", () => undefined, false);
      return cancel;
    };
  }

  /**
   * Await virtual time. Schedules a wake on the sim queue, then resolves —
   * safe to use inside actors under `runUntilEmpty()`.
   */
  sleep(delayMs: number): Promise<void> {
    return new Promise((resolve) => {
      this.schedule(delayMs, "sleep", () => resolve());
    });
  }

  schedule(delayMs: number, name: string, run: () => void | Promise<void>): void {
    this.#enqueue(this.clock.now() + delayMs, name, run, true);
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
    let active = 0;
    let failure: Error | undefined;
    let wake: (() => void) | undefined;

    const signal = () => {
      wake?.();
      wake = undefined;
    };

    while (this.#queue.length > 0 || active > 0) {
      if (failure) throw failure;

      if (this.#queue.length === 0) {
        await new Promise<void>((resolve) => {
          wake = resolve;
        });
        continue;
      }

      if (++steps > maxSteps) {
        throw this.fail("max steps exceeded", "scheduler");
      }

      const next = this.#queue.shift();
      if (!next) break;
      const delta = Math.max(0, next.at - this.clock.now());
      this.clock.advance(delta);

      active += 1;
      void Promise.resolve()
        .then(() => next.run())
        .catch((error) => {
          const message = error instanceof Error ? error.message : String(error);
          failure ??= this.fail(message, next.name);
        })
        .finally(() => {
          active -= 1;
          signal();
        });

      // Let the actor run to its first await so sleep()/schedule side effects
      // land on the queue before we decide the queue is empty.
      await Promise.resolve();
    }

    if (failure) throw failure;
  }

  fail(message: string, eventName: string): Error {
    const detail: SimulationFailure = { seed: this.seed, message, eventName };
    return new Error(
      `simulation failed (seed=${detail.seed}, event=${detail.eventName}): ${detail.message}`,
    );
  }

  #enqueue(
    at: number,
    name: string,
    run: () => void | Promise<void>,
    consumeRandom: boolean,
  ): void {
    const tie = consumeRandom ? this.random.next() : this.#tieSeq++ * Number.EPSILON;
    this.#queue.push({ at, tie, name, run });
    this.#queue.sort((a, b) => a.at - b.at || a.tie - b.tie);
  }
}

/** Parse a seed out of a simulation error message for replay. */
export function parseSeed(errorMessage: string): number | undefined {
  const match = /seed=(\d+)/.exec(errorMessage);
  return match ? Number(match[1]) : undefined;
}
