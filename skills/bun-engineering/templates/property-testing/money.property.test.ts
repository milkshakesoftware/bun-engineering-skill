import { expect, test } from "bun:test";
import * as fc from "fast-check";
import { add, decode, encode, money, type Money } from "./money.ts";

const moneyArb: fc.Arbitrary<Money> = fc
  .integer({ min: -1_000_000, max: 1_000_000 })
  .map((cents) => money(cents, "USD"));

test("encode/decode round-trips", () => {
  fc.assert(
    fc.property(moneyArb, (m) => {
      expect(decode(encode(m))).toEqual(m);
    }),
    { numRuns: 100 },
  );
});

test("add is commutative", () => {
  fc.assert(
    fc.property(moneyArb, moneyArb, (a, b) => {
      expect(add(a, b)).toEqual(add(b, a));
    }),
    { numRuns: 50 },
  );
});
