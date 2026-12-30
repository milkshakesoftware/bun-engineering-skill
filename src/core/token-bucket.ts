/**
 * Token-bucket rate limiter as a small state machine for model checking.
 * Pure: callers pass `nowMs`; no Date.now inside.
 */

export type BucketConfig = {
  readonly capacity: number;
  readonly refillPerSecond: number;
};

export type BucketState = {
  readonly tokens: number;
  readonly updatedAtMs: number;
};

export function initialBucket(config: BucketConfig, nowMs: number): BucketState {
  return { tokens: config.capacity, updatedAtMs: nowMs };
}

export function refill(config: BucketConfig, state: BucketState, nowMs: number): BucketState {
  if (nowMs < state.updatedAtMs) {
    throw new RangeError("time went backwards");
  }
  const elapsedSec = (nowMs - state.updatedAtMs) / 1000;
  const tokens = Math.min(config.capacity, state.tokens + elapsedSec * config.refillPerSecond);
  return { tokens, updatedAtMs: nowMs };
}

export function tryTake(
  config: BucketConfig,
  state: BucketState,
  nowMs: number,
  cost = 1,
): { ok: true; state: BucketState } | { ok: false; state: BucketState } {
  const refilled = refill(config, state, nowMs);
  if (refilled.tokens < cost) {
    return { ok: false, state: refilled };
  }
  return {
    ok: true,
    state: { tokens: refilled.tokens - cost, updatedAtMs: refilled.updatedAtMs },
  };
}

/** Negative control: allows taking even when empty. */
export function buggyTryTake(
  config: BucketConfig,
  state: BucketState,
  nowMs: number,
  cost = 1,
): { ok: true; state: BucketState } | { ok: false; state: BucketState } {
  const refilled = refill(config, state, nowMs);
  // Bug: never rejects.
  return {
    ok: true,
    state: { tokens: refilled.tokens - cost, updatedAtMs: refilled.updatedAtMs },
  };
}
