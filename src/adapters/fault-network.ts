import type { Network } from "../ports/network.ts";
import type { Random } from "../ports/random.ts";

export type FaultPolicy = {
  /** Probability a send is dropped entirely. */
  dropRate: number;
  /** Probability a send is duplicated once. */
  duplicateRate: number;
  /** Artificial delay range in ms applied via callback (simulation uses virtual time). */
  delayMs: { min: number; max: number };
  /** When true, send throws after enqueueing a partial/truncated payload. */
  crashAfterPartialWrite: boolean;
};

const DEFAULT_POLICY: FaultPolicy = {
  dropRate: 0,
  duplicateRate: 0,
  delayMs: { min: 0, max: 0 },
  crashAfterPartialWrite: false,
};

/**
 * Failure-injection wrapper around any Network.
 * Policy decisions are driven by an injected Random so failures replay with a seed.
 */
export class FaultNetwork implements Network {
  readonly #inner: Network;
  readonly #random: Random;
  readonly #policy: FaultPolicy;
  readonly #onDelay: (ms: number) => Promise<void>;

  constructor(
    inner: Network,
    random: Random,
    policy: Partial<FaultPolicy> = {},
    onDelay: (ms: number) => Promise<void> = async () => undefined,
  ) {
    this.#inner = inner;
    this.#random = random;
    this.#policy = { ...DEFAULT_POLICY, ...policy };
    this.#onDelay = onDelay;
  }

  async send(to: string, payload: Uint8Array): Promise<void> {
    if (this.#random.next() < this.#policy.dropRate) {
      return;
    }

    const delay =
      this.#policy.delayMs.min === this.#policy.delayMs.max
        ? this.#policy.delayMs.min
        : this.#random.int(this.#policy.delayMs.min, this.#policy.delayMs.max);
    if (delay > 0) {
      await this.#onDelay(delay);
    }

    if (this.#policy.crashAfterPartialWrite) {
      const half = Math.max(1, Math.floor(payload.length / 2));
      await this.#inner.send(to, payload.slice(0, half));
      throw new Error("injected crash after partial write");
    }

    await this.#inner.send(to, payload);

    if (this.#random.next() < this.#policy.duplicateRate) {
      await this.#inner.send(to, payload);
    }
  }

  async receive(inbox: string): Promise<Uint8Array | undefined> {
    return this.#inner.receive(inbox);
  }
}
