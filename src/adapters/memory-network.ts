import type { Network } from "../ports/network.ts";

/** Reliable in-order in-memory bus. */
export class MemoryNetwork implements Network {
  readonly #queues = new Map<string, Uint8Array[]>();

  async send(to: string, payload: Uint8Array): Promise<void> {
    const queue = this.#queues.get(to) ?? [];
    queue.push(payload.slice());
    this.#queues.set(to, queue);
  }

  async receive(inbox: string): Promise<Uint8Array | undefined> {
    const queue = this.#queues.get(inbox);
    if (!queue || queue.length === 0) return undefined;
    return queue.shift();
  }
}
