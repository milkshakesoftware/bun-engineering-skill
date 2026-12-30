import { describe, expect, test } from "bun:test";
import * as fc from "fast-check";
import {
  buggyParseFrame,
  encodeFrame,
  parseFrame,
} from "../../src/core/parser.ts";

describe("parser fuzzing (random-input)", () => {
  test("never throws on arbitrary bytes; returns structured errors", () => {
    fc.assert(
      fc.property(fc.uint8Array({ minLength: 0, maxLength: 64 }), (bytes) => {
        const result = parseFrame(bytes);
        expect(result.ok === true || result.ok === false).toBe(true);
        if (!result.ok) {
          expect(result.error.length).toBeGreaterThan(0);
        }
      }),
      { numRuns: 200 },
    );
  });

  test("round-trips valid frames", () => {
    fc.assert(
      fc.property(fc.uint8Array({ minLength: 0, maxLength: 64 }), (payload) => {
        const encoded = encodeFrame(payload);
        const parsed = parseFrame(encoded);
        expect(parsed.ok).toBe(true);
        if (parsed.ok) {
          expect(parsed.frame.payload).toEqual(payload);
          expect(parsed.rest.length).toBe(0);
        }
      }),
      { numRuns: 100 },
    );
  });

  test("rejects declared length over 1024", () => {
    const bytes = new Uint8Array(2);
    bytes[0] = 0x04;
    bytes[1] = 0x01; // 1025
    const result = parseFrame(bytes);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("frame too large");
  });

  test("negative control: buggy parser throws on huge claimed lengths", () => {
    const bytes = new Uint8Array(2);
    bytes[0] = 0xff;
    bytes[1] = 0xff;
    expect(() => buggyParseFrame(bytes)).toThrow(RangeError);
  });

  test("encodeFrame rejects oversized payloads and buggyParse handles short input", () => {
    expect(() => encodeFrame(new Uint8Array(1025))).toThrow(RangeError);
    expect(buggyParseFrame(new Uint8Array(0)).ok).toBe(false);
    const truncated = new Uint8Array([0x00, 0x04, 1, 2]);
    expect(buggyParseFrame(truncated).ok).toBe(false);
    const ok = buggyParseFrame(encodeFrame(new Uint8Array([9])));
    expect(ok.ok).toBe(true);
  });
});
