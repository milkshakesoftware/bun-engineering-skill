/**
 * Single entrypoint: typecheck + lint + io-boundary + tests with coverage.
 * Bun's runtime does not type-check; tsc --noEmit is mandatory.
 */

import { $ } from "bun";

async function step(label: string, run: () => Promise<{ exitCode: number }>): Promise<void> {
  console.log(`\n==> ${label}`);
  const result = await run();
  if (result.exitCode !== 0) {
    console.error(`verify failed at: ${label}`);
    process.exit(result.exitCode ?? 1);
  }
}

await step("typecheck (tsc --noEmit)", () => $`bunx tsc --noEmit`.nothrow());
await step("lint", () => $`bun lint src tests scripts`.nothrow());
await step("io-boundary", () => $`bun run scripts/check-io-boundary.ts`.nothrow());
await step("test + coverage", () => $`bun test --coverage tests`.nothrow());

console.log("\nverify: all checks passed");
