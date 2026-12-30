/** Fixture used only to prove the I/O boundary checker rejects violations. */
export function badNow(): number {
  return Date.now();
}

export function badRoll(): number {
  return Math.random();
}
