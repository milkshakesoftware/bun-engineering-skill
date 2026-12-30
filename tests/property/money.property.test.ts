import { describe, expect, test } from "bun:test";
import * as fc from "fast-check";
import { add, buggyAdd, decode, encode, money, roundTrip, type Money } from "../../src/core/money.ts";

const moneyArb: fc.Arbitrary<Money> = fc
  .tuple(fc.integer({ min: -1_000_000, max: 1_000_000 }), fc.constant("USD"))
  .map(([cents, currency]) => money(cents, currency));

describe("money property tests", () => {
  test("encode/decode round-trips", () => {
    fc.assert(
      fc.property(moneyArb, (m) => {
        expect(roundTrip(m)).toEqual(m);
        expect(decode(encode(m))).toEqual(m);
      }),
      { numRuns: 100 },
    );
  });

  test("add is commutative and associative for same currency", () => {
    fc.assert(
      fc.property(moneyArb, moneyArb, moneyArb, (a, b, c) => {
        expect(add(a, b)).toEqual(add(b, a));
        expect(add(add(a, b), c)).toEqual(add(a, add(b, c)));
      }),
      { numRuns: 50 },
    );
  });

  test("adding zero is idempotent identity", () => {
    const zero = money(0, "USD");
    fc.assert(
      fc.property(moneyArb, (m) => {
        expect(add(m, zero)).toEqual(m);
        expect(add(zero, m)).toEqual(m);
      }),
      { numRuns: 50 },
    );
  });

  test("rejects non-integer cents and bad currency", () => {
    expect(() => money(1.5)).toThrow(TypeError);
    expect(() => money(1, "usd")).toThrow(TypeError);
    expect(() => decode("nope")).toThrow(SyntaxError);
    expect(() => add(money(1, "USD"), money(1, "EUR"))).toThrow(TypeError);
  });

  test("negative control: buggyAdd violates sum cents === a + b", () => {
    const caught = (() => {
      try {
        fc.assert(
          fc.property(
            fc.integer({ min: 1, max: 10_000 }),
            fc.integer({ min: 1, max: 10_000 }),
            (a, b) => {
              const sum = buggyAdd(money(a), money(b));
              expect(sum.cents).toBe(a + b);
            },
          ),
          { numRuns: 40, seed: 1 },
        );
        return false;
      } catch {
        return true;
      }
    })();
    expect(caught).toBe(true);
  });
});
