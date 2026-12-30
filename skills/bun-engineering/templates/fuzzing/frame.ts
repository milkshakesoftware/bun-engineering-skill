export type ParseResult =
  | { ok: true; payload: Uint8Array; rest: Uint8Array }
  | { ok: false; error: string };

export function parseFrame(input: Uint8Array): ParseResult {
  if (input.length < 2) return { ok: false, error: "truncated header" };
  const length = (input[0]! << 8) | input[1]!;
  if (length > 1024) return { ok: false, error: "frame too large" };
  if (input.length < 2 + length) return { ok: false, error: "truncated payload" };
  return {
    ok: true,
    payload: input.slice(2, 2 + length),
    rest: input.slice(2 + length),
  };
}

export function encodeFrame(payload: Uint8Array): Uint8Array {
  if (payload.length > 1024) throw new RangeError("payload too large");
  const out = new Uint8Array(2 + payload.length);
  out[0] = (payload.length >> 8) & 0xff;
  out[1] = payload.length & 0xff;
  out.set(payload, 2);
  return out;
}
