import { describe, expect, test } from "bun:test";
import { MemoryStore } from "../../src/adapters/memory-store.ts";
import { BuggyInboxProcessor, InboxProcessor } from "../../src/core/inbox.ts";
import { parseSeed, Simulation } from "../../src/simulation/scheduler.ts";

describe("deterministic simulation", () => {
  test("duplicate deliveries are idempotent with a fixed seed", async () => {
    const sim = new Simulation(12345);
    const store = new MemoryStore();
    const inbox = new InboxProcessor(store, sim.clock);

    sim.deliver("msg-a-1", async () => {
      await inbox.handle("a", "hello");
    });
    sim.deliver("msg-a-2", async () => {
      await inbox.handle("a", "hello");
    });
    sim.deliver("msg-b", async () => {
      await inbox.handle("b", "world");
    });

    await sim.runUntilEmpty();
    expect(inbox.handledCount).toBe(2);
  });

  test("failures print a replayable seed", async () => {
    const seed = 99;
    const sim = new Simulation(seed);
    sim.schedule(0, "boom", () => {
      throw new Error("injected");
    });
    let message = "";
    try {
      await sim.runUntilEmpty();
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    expect(message).toContain(`seed=${seed}`);
    expect(parseSeed(message)).toBe(seed);

    const replay = new Simulation(seed);
    let replayed = "";
    replay.schedule(0, "boom", () => {
      throw new Error("injected");
    });
    try {
      await replay.runUntilEmpty();
    } catch (error) {
      replayed = error instanceof Error ? error.message : String(error);
    }
    expect(replayed).toBe(message);
  });

  test("negative control: buggy inbox double-applies under reordering", async () => {
    const sim = new Simulation(7);
    const store = new MemoryStore();
    const inbox = new BuggyInboxProcessor(store, sim.clock);

    sim.deliver("first", async () => {
      await inbox.handle("x", "one");
    });
    sim.deliver("dup", async () => {
      await inbox.handle("x", "one");
    });
    await sim.runUntilEmpty();

    // Technique catches the bug: handledCount should be 1 for correct dedupe.
    expect(inbox.handledCount).toBe(2);
  });

  test("runUntilEmpty fails when maxSteps is exceeded", async () => {
    const sim = new Simulation(1);
    const recur = () => {
      sim.schedule(0, "loop", recur);
    };
    recur();
    await expect(sim.runUntilEmpty(3)).rejects.toThrow(/max steps/);
  });

  test("actors can await sim.sleep without stalling the pump", async () => {
    const sim = new Simulation(42);
    const seen: number[] = [];
    sim.schedule(0, "waiter", async () => {
      seen.push(sim.clock.now());
      await sim.sleep(5);
      seen.push(sim.clock.now());
    });
    sim.schedule(2, "peer", () => {
      seen.push(sim.clock.now());
    });
    await sim.runUntilEmpty();
    expect(seen).toEqual([0, 2, 5]);
    expect(sim.clock.now()).toBe(5);
  });

  test("actors can await a bridged clock.schedule timer", async () => {
    const sim = new Simulation(7);
    let done = false;
    sim.schedule(0, "waiter", () =>
      new Promise<void>((resolve) => {
        sim.clock.schedule(4, () => {
          done = true;
          resolve();
        });
      }),
    );
    await sim.runUntilEmpty();
    expect(done).toBe(true);
    expect(sim.clock.now()).toBe(4);
  });
});
