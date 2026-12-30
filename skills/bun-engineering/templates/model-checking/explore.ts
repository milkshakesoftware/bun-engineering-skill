export type Model<S extends string, A extends string> = {
  initial: S;
  actions: readonly A[];
  step: (state: S, action: A) => S | undefined;
  invariant: (state: S) => boolean;
};

export function explore<S extends string, A extends string>(model: Model<S, A>) {
  const visited = new Set<S>();
  const queue: S[] = [model.initial];
  while (queue.length > 0) {
    const state = queue.shift()!;
    if (visited.has(state)) continue;
    visited.add(state);
    if (!model.invariant(state)) {
      return { ok: false as const, state };
    }
    for (const action of model.actions) {
      const next = model.step(state, action);
      if (next !== undefined) queue.push(next);
    }
  }
  return { ok: true as const, statesVisited: visited.size };
}
