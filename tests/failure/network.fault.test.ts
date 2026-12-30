import { describe, expect, test } from "bun:test";
import { FaultNetwork } from "../../src/adapters/fault-network.ts";
import { MemoryNetwork } from "../../src/adapters/memory-network.ts";
import { SeededRandom } from "../../src/adapters/seeded-random.ts";

describe("failure injection", () => {
  test("drop policy can discard messages (seeded)", async () => {
    const inner = new MemoryNetwork();
    const net = new FaultNetwork(inner, new SeededRandom(1), { dropRate: 1 });
    await net.send("bob", new TextEncoder().encode("gone"));
    expect(await net.receive("bob")).toBeUndefined();
  });

  test("duplicate policy can deliver twice", async () => {
    const inner = new MemoryNetwork();
    const net = new FaultNetwork(inner, new SeededRandom(2), {
      dropRate: 0,
      duplicateRate: 1,
    });
    await net.send("bob", new TextEncoder().encode("hi"));
    expect(new TextDecoder().decode(await net.receive("bob"))).toBe("hi");
    expect(new TextDecoder().decode(await net.receive("bob"))).toBe("hi");
  });

  test("partial write + crash leaves a truncated frame", async () => {
    const inner = new MemoryNetwork();
    const net = new FaultNetwork(inner, new SeededRandom(3), {
      crashAfterPartialWrite: true,
    });
    const payload = new TextEncoder().encode("ABCDEFGH");
    await expect(net.send("bob", payload)).rejects.toThrow(/partial write/);
    const received = await net.receive("bob");
    expect(received).toBeDefined();
    expect(received!.length).toBeLessThan(payload.length);
  });

  test("negative control: code that assumes reliable delivery fails under drops", async () => {
    const inner = new MemoryNetwork();
    const net = new FaultNetwork(inner, new SeededRandom(11), { dropRate: 1 });

    // Naive client: send once and assume the peer received it.
    async function naiveRequest(body: string): Promise<string> {
      await net.send("server", new TextEncoder().encode(body));
      const reply = await net.receive("client");
      if (!reply) throw new Error("no reply — network dropped the request");
      return new TextDecoder().decode(reply);
    }

    await expect(naiveRequest("ping")).rejects.toThrow(/dropped/);
  });

  test("delay policy invokes onDelay before delivery", async () => {
    const inner = new MemoryNetwork();
    const delays: number[] = [];
    const net = new FaultNetwork(
      inner,
      new SeededRandom(4),
      { dropRate: 0, delayMs: { min: 3, max: 3 } },
      async (ms) => {
        delays.push(ms);
      },
    );
    await net.send("bob", new TextEncoder().encode("x"));
    expect(delays).toEqual([3]);
    expect(new TextDecoder().decode(await net.receive("bob"))).toBe("x");
  });

  test("variable delay range uses Random.int and default onDelay", async () => {
    const inner = new MemoryNetwork();
    const net = new FaultNetwork(inner, new SeededRandom(5), {
      dropRate: 0,
      delayMs: { min: 1, max: 4 },
    });
    await net.send("bob", new TextEncoder().encode("y"));
    expect(new TextDecoder().decode(await net.receive("bob"))).toBe("y");
  });
});
