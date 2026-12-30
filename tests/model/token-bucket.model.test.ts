import { describe, expect, test } from "bun:test";
import * as fc from "fast-check";
import {
  buggyTryTake,
  initialBucket,
  tryTake,
  type BucketConfig,
  type BucketState,
} from "../../src/core/token-bucket.ts";
import { explore } from "../../src/model/exhaustive.ts";

type DoorState = "closed" | "open" | "locked";
type DoorAction = "open" | "close" | "lock" | "unlock";

describe("model checking", () => {
  test("exhaustive explore finds no invariant violations for a door FSM", () => {
    const result = explore<DoorState, DoorAction>({
      initial: "closed",
      actions: ["open", "close", "lock", "unlock"],
      step(state, action) {
        switch (action) {
          case "open":
            return state === "closed" ? "open" : undefined;
          case "close":
            return state === "open" ? "closed" : undefined;
          case "lock":
            return state === "closed" ? "locked" : undefined;
          case "unlock":
            return state === "locked" ? "closed" : undefined;
        }
      },
      invariant(state) {
        return state === "closed" || state === "open" || state === "locked";
      },
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.statesVisited).toBe(3);
    }
  });

  test("exhaustive explore catches an illegal transition model", () => {
    const result = explore<DoorState, DoorAction>({
      initial: "closed",
      actions: ["open", "close", "lock", "unlock"],
      step(state, action) {
        // Bug: opening from locked is allowed.
        if (action === "open" && (state === "closed" || state === "locked")) return "open";
        if (action === "close" && state === "open") return "closed";
        if (action === "lock" && state === "closed") return "locked";
        if (action === "unlock" && state === "locked") return "closed";
        return undefined;
      },
      invariant(state) {
        // "Business rule": must not be open after being locked without unlock.
        // Encode as: track via a poisoned state name — here we just forbid open-from-locked
        // by checking a phantom: if we reached open via lock path, fail.
        // Simpler negative control: mark "open" invalid when previous was locked by
        // using a dedicated invariant on a broken model that steps locked -> open.
        void state;
        return true;
      },
    });
    // Strengthen: use a model whose invariant forbids open-from-locked by tagging.
    const tagged = explore<"closed" | "open" | "locked" | "illegal", DoorAction>({
      initial: "closed",
      actions: ["open", "close", "lock", "unlock"],
      step(state, action) {
        if (action === "open" && state === "closed") return "open";
        if (action === "open" && state === "locked") return "illegal";
        if (action === "close" && state === "open") return "closed";
        if (action === "lock" && state === "closed") return "locked";
        if (action === "unlock" && state === "locked") return "closed";
        return undefined;
      },
      invariant: (state) => state !== "illegal",
    });
    expect(tagged.ok).toBe(false);
    if (!tagged.ok) {
      expect(tagged.kind).toBe("invariant");
      expect(tagged.state).toBe("illegal");
    }
    expect(result.ok).toBe(true);
  });

  test("fast-check model-based commands keep the bucket non-negative", () => {
    const config: BucketConfig = { capacity: 5, refillPerSecond: 1 };

    type Model = { tokens: number; now: number };
    type Real = { state: BucketState; now: number };

    const takeCommand = fc.integer({ min: 1, max: 3 }).map((cost) => ({
      check: (_m: Model) => true,
      run: (m: Model, r: Real) => {
        m.now += 100;
        r.now += 100;
        const before = m.tokens + (100 / 1000) * config.refillPerSecond;
        const modelTokens = Math.min(config.capacity, before);
        const result = tryTake(config, r.state, r.now, cost);
        r.state = result.state;
        if (modelTokens >= cost) {
          expect(result.ok).toBe(true);
          m.tokens = modelTokens - cost;
        } else {
          expect(result.ok).toBe(false);
          m.tokens = modelTokens;
        }
        expect(r.state.tokens).toBeGreaterThanOrEqual(0);
        expect(r.state.tokens).toBeLessThanOrEqual(config.capacity);
      },
      toString: () => `take(${cost})`,
    }));

    fc.assert(
      fc.property(fc.commands([takeCommand], { maxCommands: 20 }), (cmds) => {
        const setup = () => ({
          model: { tokens: config.capacity, now: 0 },
          real: { state: initialBucket(config, 0), now: 0 },
        });
        fc.modelRun(setup, cmds);
      }),
      { numRuns: 30 },
    );
  });

  test("negative control: buggyTryTake goes negative and is detected", () => {
    const config: BucketConfig = { capacity: 1, refillPerSecond: 0 };
    let state = initialBucket(config, 0);
    state = tryTake(config, state, 0, 1).state;
    const buggy = buggyTryTake(config, state, 0, 1);
    expect(buggy.ok).toBe(true);
    expect(buggy.state.tokens).toBeLessThan(0);

    const detected = buggy.state.tokens < 0 || buggy.state.tokens > config.capacity;
    expect(detected).toBe(true);
  });

  test("refill rejects time travel", () => {
    const config: BucketConfig = { capacity: 2, refillPerSecond: 1 };
    const state = initialBucket(config, 10);
    expect(() => tryTake(config, state, 0, 1)).toThrow(RangeError);
  });

  test("exhaustive explorer reports maxStates overflow", () => {
    const result = explore<"a" | "b", "flip">({
      initial: "a",
      actions: ["flip"],
      step: (state) => (state === "a" ? "b" : "a"),
      invariant: () => true,
    }, 1);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.kind).toBe("dead-end");
  });
});
