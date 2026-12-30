# Replaceable dependencies

## Pattern

1. Define a **small interface** in a ports folder (`Clock`, `Random`, `Store`, `Network`).
2. Implement **at least two adapters**: production (system) and test (memory / seeded).
3. Run **one contract test suite** against every adapter that can honor it.
4. Core code depends only on the interface.

## Contract tests

Parameterize tests with a factory:

```ts
function storeContract(name: string, create: () => Store) {
  describe(`Store contract: ${name}`, () => {
    test("round-trips", async () => { /* … */ });
  });
}
storeContract("MemoryStore", () => new MemoryStore());
```

System adapters that are non-deterministic still get smoke assertions (finite `now()`, `next()` in range). Deep behavioral tests use the memory/seeded adapters.
