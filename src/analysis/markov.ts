import { binom } from "../core/hamming";

/**
 * the book's markov chain for schöning's walk: from state j > 0 go to j − 1 with probability 1/k
 * and to j + 1 with probability (k − 1)/k; state 0 (a solution) is absorbing.
 * returns hit[s] = P(first arrival in state 0 after exactly s flips), s = 0 … steps.
 */
export function hittingProbabilities(
  k: number,
  start: number[],
  steps: number,
): number[] {
  const down = 1 / k;
  const up = 1 - down;
  const size = start.length + steps + 1;
  let dist = new Float64Array(size);
  start.forEach((p, j) => (dist[j] = p));
  const hit = [dist[0]];
  dist[0] = 0;
  for (let s = 1; s <= steps; s++) {
    const next = new Float64Array(size);
    for (let j = 1; j < size - 1; j++) {
      const p = dist[j];
      if (p === 0) continue;
      next[j - 1] += p * down;
      next[j + 1] += p * up;
    }
    hit.push(next[0]);
    next[0] = 0;
    dist = next;
  }
  return hit;
}

/** probability mass still walking (not absorbed) after `steps` flips. */
export function remainingMass(
  k: number,
  start: number[],
  steps: number,
): number {
  const hit = hittingProbabilities(k, start, steps);
  return start.reduce((a, b) => a + b, 0) - hit.reduce((a, b) => a + b, 0);
}

/** distance of a uniformly random start from α₀: Binomial(n, 1/2). */
export const binomialStart = (n: number): number[] =>
  Array.from({ length: n + 1 }, (_, j) => binom(n, j) / 2 ** n);

export const pointStart = (d: number): number[] =>
  Array.from({ length: d + 1 }, (_, j) => (j === d ? 1 : 0));

/**
 * q = success probability of one run with L evaluations (L − 1 flips in between) from a uniformly
 * random start, in the markov model. it is a lower bound for the real walk.
 */
export function runSuccessProbability(n: number, k: number, L: number): number {
  const hit = hittingProbabilities(k, binomialStart(n), Math.max(0, L - 1));
  return hit.reduce((a, b) => a + b, 0);
}

/** error bound of t independent runs: (1 − q)^t, computed in log space to stay accurate. */
export const errorBound54 = (q: number, t: number): number =>
  Math.exp(t * Math.log1p(-q));
