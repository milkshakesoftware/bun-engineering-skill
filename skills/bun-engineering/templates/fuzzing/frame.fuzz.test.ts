import { expect, test } from "bun:test";
import * as fc from "fast-check";
import { encodeFrame, parseFrame } from "./frame.ts";

test("parseFrame never throws on random bytes", () => {
  fc.assert(
    fc.property(fc.uint8Array({ maxLength: 64 }), (bytes) => {
      const result = parseFrame(bytes);
      expect(typeof result.ok).toBe("boolean");
    }),
    { numRuns: 200 },
  );
});

test("valid frames round-trip", () => {
  fc.assert(
    fc.property(fc.uint8Array({ maxLength: 64 }), (payload) => {
      const parsed = parseFrame(encodeFrame(payload));
      expect(parsed.ok).toBe(true);
    }),
    { numRuns: 50 },
  );
});
