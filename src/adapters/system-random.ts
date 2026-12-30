import type { Random } from "../ports/random.ts";

/** Non-deterministic host entropy. Do not use inside simulation tests. */
export class SystemRandom implements Random {
  next(): number {
    return Math.random();
  }

  int(min: number, max: number): number {
    if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
      throw new RangeError(`invalid range [${min}, ${max}]`);
    }
    return min + Math.floor(Math.random() * (max - min + 1));
  }
}
