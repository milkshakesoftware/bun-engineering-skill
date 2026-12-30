import { describe, expect, test } from "bun:test";
import type { Random } from "../../src/ports/random.ts";
import { SeededRandom } from "../../src/adapters/seeded-random.ts";
import { SystemRandom } from "../../src/adapters/system-random.ts";

function randomContract(name: string, create: () => Random): void {
  describe(`Random contract: ${name}`, () => {
    test("next is in [0, 1)", () => {
      const random = create();
      for (let i = 0; i < 20; i++) {
        const value = random.next();
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(1);
      }
    });

    test("int stays within inclusive bounds", () => {
      const random = create();
      for (let i = 0; i < 20; i++) {
        const value = random.int(3, 7);
        expect(value).toBeGreaterThanOrEqual(3);
        expect(value).toBeLessThanOrEqual(7);
      }
    });
  });
}

randomContract("SeededRandom", () => new SeededRandom(42));
randomContract("SystemRandom", () => new SystemRandom());

describe("SeededRandom", () => {
  test("same seed yields the same sequence", () => {
    const a = new SeededRandom(7);
    const b = new SeededRandom(7);
    expect(Array.from({ length: 5 }, () => a.next())).toEqual(
      Array.from({ length: 5 }, () => b.next()),
    );
  });

  test("rejects an inverted int range", () => {
    expect(() => new SeededRandom(1).int(5, 1)).toThrow(RangeError);
  });
});
