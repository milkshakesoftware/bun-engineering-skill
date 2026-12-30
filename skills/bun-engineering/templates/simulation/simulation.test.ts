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
