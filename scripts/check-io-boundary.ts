/**
 * Fail the build when core logic imports or calls host I/O primitives.
 *
 * Usage:
 *   bun run scripts/check-io-boundary.ts [rootDir...]
 *
 * Defaults to scanning src/core. Pass fixture paths in tests to prove rejection.
 */

import { readdir, stat } from "node:fs/promises";
import { join, relative } from "node:path";

const FORBIDDEN: Array<{ id: string; pattern: RegExp; hint: string }> = [
  { id: "Date.now", pattern: /\bDate\.now\s*\(/, hint: "inject Clock" },
  { id: "Math.random", pattern: /\bMath\.random\s*\(/, hint: "inject Random" },
  { id: "fetch", pattern: /\bfetch\s*\(/, hint: "inject Network" },
  { id: "process.env", pattern: /\bprocess\.env\b/, hint: "pass config from the edge" },
  { id: "Bun.file", pattern: /\bBun\.file\s*\(/, hint: "inject Store / filesystem port" },
  { id: "Bun.write", pattern: /\bBun\.write\s*\(/, hint: "inject Store / filesystem port" },
  { id: "node:fs", pattern: /from\s+["']node:fs(?:\/promises)?["']/, hint: "inject Store" },
  { id: "fs-import", pattern: /from\s+["']fs(?:\/promises)?["']/, hint: "inject Store" },
  { id: "setTimeout", pattern: /\bsetTimeout\s*\(/, hint: "inject Timer / Clock" },
  { id: "setInterval", pattern: /\bsetInterval\s*\(/, hint: "inject Timer / Clock" },
  {
    id: "crypto.random",
    pattern: /\bcrypto\.(?:getRandomValues|randomUUID)\s*\(/,
    hint: "inject Random",
  },
];

export type Violation = {
  file: string;
  line: number;
  id: string;
  hint: string;
  text: string;
};

export async function collectTsFiles(root: string): Promise<string[]> {
  const out: string[] = [];
  async function walk(dir: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name === "fixtures") continue;
        await walk(path);
      } else if (entry.isFile() && entry.name.endsWith(".ts")) {
        out.push(path);
      }
    }
  }
  await walk(root);
  return out;
}

export function scanSource(file: string, source: string): Violation[] {
  const violations: Violation[] = [];
  const lines = source.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i] ?? "";
    const trimmed = text.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) {
      continue;
    }
    for (const rule of FORBIDDEN) {
      if (rule.pattern.test(text)) {
        violations.push({
          file,
          line: i + 1,
          id: rule.id,
          hint: rule.hint,
          text: trimmed,
        });
      }
    }
  }
  return violations;
}

export async function checkPaths(paths: string[]): Promise<Violation[]> {
  const files: string[] = [];
  for (const path of paths) {
    const info = await stat(path);
    if (info.isDirectory()) {
      files.push(...(await collectTsFiles(path)));
    } else if (info.isFile()) {
      files.push(path);
    } else {
      throw new Error(`unsupported path: ${path}`);
    }
  }

  const violations: Violation[] = [];
  for (const file of files) {
    const source = await Bun.file(file).text();
    violations.push(...scanSource(relative(process.cwd(), file), source));
  }
  return violations;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const targets = args.length > 0 ? args : ["src/core"];
  const violations = await checkPaths(targets);
  if (violations.length === 0) {
    console.log(`io-boundary: ok (${targets.join(", ")})`);
    return;
  }
  console.error("io-boundary: violations found");
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line}  ${v.id}  → ${v.hint}`);
    console.error(`    ${v.text}`);
  }
  process.exit(1);
}

if (import.meta.main) {
  await main();
}
