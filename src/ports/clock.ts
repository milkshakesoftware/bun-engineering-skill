/** Wall-clock and scheduling without coupling to Date.now / setTimeout. */
export interface Clock {
  /** Milliseconds since an arbitrary epoch. Monotonic within one process is preferred. */
  now(): number;
}

export interface Timer {
  /** Schedule `fn` after `delayMs` of clock time. Returns a cancel handle. */
  schedule(delayMs: number, fn: () => void): () => void;
}
