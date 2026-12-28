import { popcount } from "./assignment";

export function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** |H_p(α)| = Σ_{i=0}^{p} C(n, i); independent of the center α. */
export function ballSize(n: number, p: number): number {
  let s = 0;
  for (let i = 0; i <= Math.min(p, n); i++) s += binom(n, i);
  return s;
}

/** indices of all assignments within distance p of `center` (n ≤ ~16, uses 32-bit ints). */
export function ballMembers(center: number, n: number, p: number): number[] {
  const out: number[] = [];
  const size = 1 << n;
  for (let x = 0; x < size; x++) if (popcount(x ^ center) <= p) out.push(x);
  return out;
}

/** Σ_{i=0}^{p} k^i: calls made by one localsearch(α, p) when every branch fails. */
export function treeSize(k: number, p: number): number {
  let s = 0;
  let pow = 1;
  for (let i = 0; i <= p; i++) {
    s += pow;
    pow *= k;
  }
  return s;
}
