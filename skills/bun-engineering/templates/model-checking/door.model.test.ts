import { expect, test } from "bun:test";
import { explore } from "./explore.ts";

type State = "closed" | "open" | "locked" | "illegal";
type Action = "open" | "close" | "lock" | "unlock";

test("door FSM is safe", () => {
  const result = explore<State, Action>({
    initial: "closed",
    actions: ["open", "close", "lock", "unlock"],
    step(state, action) {
      if (action === "open" && state === "closed") return "open";
      if (action === "close" && state === "open") return "closed";
      if (action === "lock" && state === "closed") return "locked";
      if (action === "unlock" && state === "locked") return "closed";
      return undefined;
    },
    invariant: (state) => state !== "illegal",
  });
  expect(result.ok).toBe(true);
});

test("negative control: opening while locked is illegal", () => {
  const result = explore<State, Action>({
    initial: "closed",
    actions: ["open", "close", "lock", "unlock"],
    step(state, action) {
      if (action === "open" && state === "closed") return "open";
      if (action === "open" && state === "locked") return "illegal";
      if (action === "close" && state === "open") return "closed";
      if (action === "lock" && state === "closed") return "locked";
      if (action === "unlock" && state === "locked") return "closed";
      return undefined;
    },
    invariant: (state) => state !== "illegal",
  });
  expect(result.ok).toBe(false);
});
