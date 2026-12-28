/**
 * assignments as bit arrays. the string form "x1 x2 … xn" reads left to right, and its
 * integer index treats x1 as the most significant bit, so index order = lexicographic order.
 */
export type Bits = Uint8Array;

export function bitsToString(a: ArrayLike<number>): string {
  let s = "";
  for (let i = 0; i < a.length; i++) s += a[i] ? "1" : "0";
  return s;
}

export function stringToBits(s: string): Bits {
  const a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s[i] === "1" ? 1 : 0;
  return a;
}

export function indexToBits(idx: number, n: number): Bits {
  const a = new Uint8Array(n);
  for (let i = 0; i < n; i++) a[i] = Math.floor(idx / 2 ** (n - 1 - i)) % 2;
  return a;
}

export function bitsToIndex(a: ArrayLike<number>): number {
  let idx = 0;
  for (let i = 0; i < a.length; i++) idx = idx * 2 + (a[i] ? 1 : 0);
  return idx;
}

export function hamming(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

export function popcount(x: number): number {
  let c = 0;
  while (x) {
    x &= x - 1;
    c++;
  }
  return c;
}

export const isBitString = (s: string, n: number): boolean =>
  s.length === n && /^[01]+$/.test(s);
