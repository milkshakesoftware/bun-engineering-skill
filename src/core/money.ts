/**
 * Pure money helpers — no I/O. Used to demonstrate property tests
 * (round-trips, invariants, idempotency).
 */

export type Money = {
  /** Integer minor units (cents). */
  readonly cents: number;
  readonly currency: string;
};

export function money(cents: number, currency = "USD"): Money {
  if (!Number.isInteger(cents)) {
    throw new TypeError("cents must be an integer");
  }
  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new TypeError("currency must be a 3-letter ISO code");
  }
  return { cents, currency };
}

export function add(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(a.cents + b.cents, a.currency);
}

export function encode(m: Money): string {
  const sign = m.cents < 0 ? "-" : "";
  const abs = Math.abs(m.cents);
  const major = Math.floor(abs / 100);
  const minor = String(abs % 100).padStart(2, "0");
  return `${sign}${m.currency}:${major}.${minor}`;
}

export function decode(raw: string): Money {
  const match = /^(-)?([A-Z]{3}):(\d+)\.(\d{2})$/.exec(raw);
  if (!match) {
    throw new SyntaxError(`invalid money encoding: ${raw}`);
  }
  const negative = match[1] === "-";
  const currency = match[2]!;
  const major = Number(match[3]);
  const minor = Number(match[4]);
  const cents = major * 100 + minor;
  return money(negative ? -cents : cents, currency);
}

/** Applying encode∘decode (or decode∘encode) leaves the value unchanged. */
export function roundTrip(m: Money): Money {
  return decode(encode(m));
}

function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) {
    throw new TypeError(`currency mismatch: ${a.currency} vs ${b.currency}`);
  }
}

/** Deliberately broken variant for negative-control property tests. */
export function buggyAdd(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  // Bug: drops the last cent of b when b is positive.
  const adjusted = b.cents > 0 ? b.cents - 1 : b.cents;
  return money(a.cents + adjusted, a.currency);
}
