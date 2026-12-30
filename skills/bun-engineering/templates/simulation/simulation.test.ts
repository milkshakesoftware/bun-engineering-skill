import { expect, test } from "bun:test";
import { Simulation } from "./scheduler.ts";

test("replay prints and honors the seed", async () => {
  const seed = 42;
  const run = async (s: number) => {
    const sim = new Simulation(s);
    sim.schedule(0, "boom", () => {
      throw new Error("x");
    });
    try {
      await sim.runUntilEmpty();
      return "";
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  };
  const first = await run(seed);
  expect(first).toContain(`seed=${seed}`);
  expect(await run(seed)).toBe(first);
});

test("await sim.sleep does not stall the pump", async () => {
  const sim = new Simulation(1);
  const seen: number[] = [];
  sim.schedule(0, "waiter", async () => {
    seen.push(sim.now());
    await sim.sleep(5);
    seen.push(sim.now());
  });
  sim.schedule(2, "peer", () => {
    seen.push(sim.now());
  });
  await sim.runUntilEmpty();
  expect(seen).toEqual([0, 2, 5]);
});
