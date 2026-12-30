import { expect, test } from "bun:test";
import { FaultNetwork, type Network } from "./fault-network.ts";

class MemoryNetwork implements Network {
  #q = new Map<string, Uint8Array[]>();
  async send(to: string, payload: Uint8Array) {
    const list = this.#q.get(to) ?? [];
    list.push(payload.slice());
    this.#q.set(to, list);
  }
  async receive(inbox: string) {
    return this.#q.get(inbox)?.shift();
  }
}

test("dropRate 1 discards messages", async () => {
  const net = new FaultNetwork(new MemoryNetwork(), { next: () => 0 }, {
    dropRate: 1,
    duplicateRate: 0,
    crashAfterPartialWrite: false,
  });
  await net.send("a", new Uint8Array([1]));
  expect(await net.receive("a")).toBeUndefined();
});
