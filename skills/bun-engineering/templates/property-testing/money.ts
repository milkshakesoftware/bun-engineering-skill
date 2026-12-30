export type Money = { readonly cents: number; readonly currency: string };

export function money(cents: number, currency = "USD"): Money {
  if (!Number.isInteger(cents)) throw new TypeError("cents must be an integer");
  return { cents, currency };
}

export function add(a: Money, b: Money): Money {
  if (a.currency !== b.currency) throw new TypeError("currency mismatch");
  return money(a.cents + b.cents, a.currency);
}

export function encode(m: Money): string {
  const sign = m.cents < 0 ? "-" : "";
  const abs = Math.abs(m.cents);
  return `${sign}${m.currency}:${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

export function decode(raw: string): Money {
  const match = /^(-)?([A-Z]{3}):(\d+)\.(\d{2})$/.exec(raw);
  if (!match) throw new SyntaxError(`invalid money encoding: ${raw}`);
  const cents = Number(match[3]) * 100 + Number(match[4]);
  return money(match[1] === "-" ? -cents : cents, match[2]!);
}
