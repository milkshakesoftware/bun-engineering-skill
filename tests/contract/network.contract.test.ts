import { describe, expect, test } from "bun:test";
import type { Network } from "../../src/ports/network.ts";
import { MemoryNetwork } from "../../src/adapters/memory-network.ts";

function networkContract(name: string, create: () => Network): void {
  describe(`Network contract: ${name}`, () => {
    test("delivers messages in order for a single inbox", async () => {
      const net = create();
      await net.send("alice", new TextEncoder().encode("one"));
      await net.send("alice", new TextEncoder().encode("two"));
      const first = await net.receive("alice");
      const second = await net.receive("alice");
      const third = await net.receive("alice");
      expect(new TextDecoder().decode(first)).toBe("one");
      expect(new TextDecoder().decode(second)).toBe("two");
      expect(third).toBeUndefined();
    });
  });
}

networkContract("MemoryNetwork", () => new MemoryNetwork());
