import type { Clock } from "../ports/clock.ts";
import type { Store } from "../ports/store.ts";

/**
 * Exactly-once-ish inbox processor: dedupes by message id using Store.
 * Pure with respect to time/persistence — both are injected.
 */
export class InboxProcessor {
  readonly #store: Store;
  readonly #clock: Clock;
  readonly #processedKey = "inbox:processed";
  #handled = 0;

  constructor(store: Store, clock: Clock) {
    this.#store = store;
    this.#clock = clock;
  }

  get handledCount(): number {
    return this.#handled;
  }

  async handle(messageId: string, body: string): Promise<"applied" | "duplicate"> {
    const raw = (await this.#store.get(this.#processedKey)) ?? "{}";
    const seen = JSON.parse(raw) as Record<string, number>;
    if (seen[messageId] !== undefined) {
      return "duplicate";
    }
    seen[messageId] = this.#clock.now();
    await this.#store.set(this.#processedKey, JSON.stringify(seen));
    this.#handled += 1;
    void body;
    return "applied";
  }
}

/** Negative-control: ignores dedupe and always applies. */
export class BuggyInboxProcessor {
  readonly #store: Store;
  readonly #clock: Clock;
  #handled = 0;

  constructor(store: Store, clock: Clock) {
    this.#store = store;
    this.#clock = clock;
  }

  get handledCount(): number {
    return this.#handled;
  }

  async handle(messageId: string, body: string): Promise<"applied" | "duplicate"> {
    const raw = (await this.#store.get("inbox:processed")) ?? "{}";
    const seen = JSON.parse(raw) as Record<string, number>;
    // Bug: records arrival but never consults it before applying.
    seen[messageId] = this.#clock.now();
    await this.#store.set("inbox:processed", JSON.stringify(seen));
    this.#handled += 1;
    void body;
    return "applied";
  }
}
