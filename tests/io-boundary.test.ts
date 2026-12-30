import { describe, expect, test } from "bun:test";
import { checkPaths } from "../scripts/check-io-boundary.ts";

describe("io-boundary check", () => {
  test("accepts pure core", async () => {
    const violations = await checkPaths(["src/core"]);
    expect(violations).toEqual([]);
  });

  test("rejects a core fixture that calls Date.now / Math.random", async () => {
    const violations = await checkPaths(["tests/fixtures/core-with-io.ts"]);
    expect(violations.length).toBeGreaterThanOrEqual(2);
    expect(violations.some((v) => v.id === "Date.now")).toBe(true);
    expect(violations.some((v) => v.id === "Math.random")).toBe(true);
  });
});
