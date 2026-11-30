import type { Clause, Formula } from "./formula";
import { literalTrue } from "./formula";
import type { Rng } from "./prng";

/** k distinct variables, random signs, sorted by variable for readability. */
export function randomClause(n: number, k: number, rng: Rng): Clause {
  const vars = new Set<number>();
  while (vars.size < k) vars.add(1 + rng.int(n));
  return [...vars]
    .sort((a, b) => a - b)
    .map((v) => (rng.next() < 0.5 ? -v : v));
}

export function randomKSat(n: number, k: number, m: number, rng: Rng): Formula {
  const clauses: Clause[] = [];
  for (let i = 0; i < m; i++) clauses.push(randomClause(n, k, rng));
  return { n, clauses };
}

/**
 * Planted instance: clauses that α₀ falsifies are redrawn. This biases the formula toward α₀,
 * so planted instances are easier than uniformly random ones at the same m/n.
 */
export function plantedKSat(
  n: number,
  k: number,
  m: number,
  alpha0: ArrayLike<number>,
  rng: Rng,
): Formula {
  const clauses: Clause[] = [];
  while (clauses.length < m) {
    const c = randomClause(n, k, rng);
    if (c.some((l) => literalTrue(l, alpha0))) clauses.push(c);
  }
  return { n, clauses };
}

/**
 * All 2^k sign patterns on x1…xk make the formula unsatisfiable for every n ≥ k;
 * the random clauses on top keep it from looking trivial.
 */
export function unsatKSat(n: number, k: number, m: number, rng: Rng): Formula {
  const clauses: Clause[] = [];
  for (let mask = 0; mask < 1 << k; mask++) {
    const c: Clause = [];
    for (let i = 0; i < k; i++)
      c.push(mask & (1 << (k - 1 - i)) ? -(i + 1) : i + 1);
    clauses.push(c);
  }
  while (clauses.length < m) clauses.push(randomClause(n, k, rng));
  return { n, clauses };
}

/** The book's running example (n = 4, solution α₀ = 0000). */
export function exampleFormula(): Formula {
  return {
    n: 4,
    clauses: [
      [-2, 3, 4],
      [2, -3, -4],
      [1, -2, 3],
      [-2, -3, 4],
      [-2, -3, -4],
      [-2, 3, -4],
      [1, 2, -4],
      [-1, 2, 3],
      [2, -3, 4],
    ],
  };
}

export const randomBits = (n: number, rng: Rng): Uint8Array => {
  const a = new Uint8Array(n);
  for (let i = 0; i < n; i++) a[i] = rng.int(2);
  return a;
};

/** A uniformly random assignment at exactly distance d from `center` (event E₁ in the book). */
export function bitsAtDistance(
  center: ArrayLike<number>,
  d: number,
  rng: Rng,
): Uint8Array {
  const n = center.length;
  const a = Uint8Array.from(center);
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < Math.min(d, n); i++) {
    const j = i + rng.int(n - i);
    [idx[i], idx[j]] = [idx[j], idx[i]];
    a[idx[i]] ^= 1;
  }
  return a;
}
