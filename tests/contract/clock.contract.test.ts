import { describe, expect, test } from "bun:test";
import type { Clock } from "../../src/ports/clock.ts";
import { MemoryClock } from "../../src/adapters/memory-clock.ts";
import { SystemClock } from "../../src/adapters/system-clock.ts";

function clockContract(name: string, create: () => Clock): void {
  describe(`Clock contract: ${name}`, () => {
    test("now returns a finite number", () => {
      const clock = create();
      const value = clock.now();
      expect(Number.isFinite(value)).toBe(true);
    });
  });
}

clockContract("MemoryClock", () => new MemoryClock(1000));
clockContract("SystemClock", () => new SystemClock());

describe("MemoryClock scheduling", () => {
  test("fires timers when time advances", () => {
    const clock = new MemoryClock(0);
    const seen: number[] = [];
    clock.schedule(10, () => seen.push(clock.now()));
    clock.schedule(5, () => seen.push(clock.now()));
    clock.advance(4);
    expect(seen).toEqual([]);
    clock.advance(1);
    expect(seen).toEqual([5]);
    clock.advance(5);
    expect(seen).toEqual([5, 10]);
  });

  test("cancel prevents a timer from firing", () => {
    const clock = new MemoryClock(0);
    let fired = false;
    const cancel = clock.schedule(5, () => {
      fired = true;
    });
    cancel();
    clock.advance(10);
    expect(fired).toBe(false);
  });
});
