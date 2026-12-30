import { describe, expect, test } from "bun:test";
import type { Store } from "../../src/ports/store.ts";
import { MemoryStore } from "../../src/adapters/memory-store.ts";

function storeContract(name: string, create: () => Store): void {
  describe(`Store contract: ${name}`, () => {
    test("round-trips values and deletes", async () => {
      const store = create();
      expect(await store.get("a")).toBeUndefined();
      await store.set("a", "1");
      expect(await store.get("a")).toBe("1");
      await store.set("a", "2");
      expect(await store.get("a")).toBe("2");
      await store.delete("a");
      expect(await store.get("a")).toBeUndefined();
    });
  });
}

storeContract("MemoryStore", () => new MemoryStore());
