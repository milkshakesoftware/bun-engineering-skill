/**
 * Tiny exhaustive state-space checker for finite state machines.
 * Prefer for small critical protocols; escalate to TLA+ when the state
 * space or concurrency exceeds what this can explore.
 */

export type Transition<S, A> = {
  readonly from: S;
  readonly action: A;
  readonly to: S;
};

export type Model<S extends string, A extends string> = {
  readonly initial: S;
  readonly actions: readonly A[];
  readonly step: (state: S, action: A) => S | undefined;
  /** Invariant that must hold in every reachable state. */
  readonly invariant: (state: S) => boolean;
};

export type ExplorationResult<S, A> =
  | { ok: true; statesVisited: number; transitions: number }
  | {
      ok: false;
      kind: "invariant" | "dead-end";
      state: S;
      trace: Transition<S, A>[];
      detail: string;
    };

export function explore<S extends string, A extends string>(
  model: Model<S, A>,
  maxStates = 10_000,
): ExplorationResult<S, A> {
  const visited = new Set<S>();
  const queue: Array<{ state: S; trace: Transition<S, A>[] }> = [
    { state: model.initial, trace: [] },
  ];
  let transitions = 0;

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current.state)) continue;
    visited.add(current.state);

    if (!model.invariant(current.state)) {
      return {
        ok: false,
        kind: "invariant",
        state: current.state,
        trace: current.trace,
        detail: `invariant violated in state ${current.state}`,
      };
    }

    if (visited.size > maxStates) {
      return {
        ok: false,
        kind: "dead-end",
        state: current.state,
        trace: current.trace,
        detail: `exceeded maxStates=${maxStates}`,
      };
    }

    for (const action of model.actions) {
      const next = model.step(current.state, action);
      if (next === undefined) continue;
      transitions += 1;
      const hop: Transition<S, A> = { from: current.state, action, to: next };
      queue.push({ state: next, trace: [...current.trace, hop] });
    }
  }

  return { ok: true, statesVisited: visited.size, transitions };
}
