import { indexToBits, popcount } from "../core/assignment";
import { ballSize } from "../core/hamming";

const cache = new Map<string, number[]>();

/**
 * greedy covering code: repeatedly take the word whose ball covers the most uncovered words
 * (ties: smallest index). not optimal, but small enough to compute for n₀ ≤ 12.
 */
export function greedyCode(n0: number, R: number): number[] {
  const key = `${n0}/${R}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const size = 1 << n0;
  const masks: number[] = [];
  for (let x = 0; x < size; x++) if (popcount(x) <= R) masks.push(x);

  const covered = new Uint8Array(size);
  const gain = new Int32Array(size).fill(masks.length);
  let uncovered = size;
  const code: number[] = [];
  while (uncovered > 0) {
    let best = 0;
    for (let w = 1; w < size; w++) if (gain[w] > gain[best]) best = w;
    code.push(best);
    for (const m of masks) {
      const u = best ^ m;
      if (covered[u]) continue;
      covered[u] = 1;
      uncovered--;
      for (const m2 of masks) gain[u ^ m2]--;
    }
  }
  code.sort((a, b) => a - b);
  cache.set(key, code);
  return code;
}

export interface CodeBlock {
  len: number;
  R: number;
  code: number[];
}

export interface CodePlan {
  n: number;
  blocks: CodeBlock[];
  /** total covering radius = Σ block radii; localsearch runs with this p. */
  p: number;
  size: number;
}

/**
 * covering code for {0,1}ⁿ: the (n₀, R) code concatenated over ⌊n/n₀⌋ blocks. a last block of
 * length r = n mod n₀ gets its own code with radius ⌊R·r/n₀⌋, so the radius stays ≈ (R/n₀)·n.
 */
export function codePlan(n: number, n0: number, R: number): CodePlan {
  const blocks: CodeBlock[] = [];
  for (let i = 0; i < Math.floor(n / n0); i++)
    blocks.push({ len: n0, R, code: greedyCode(n0, R) });
  const r = n % n0;
  if (r > 0) {
    const Rr = Math.floor((R * r) / n0);
    blocks.push({ len: r, R: Rr, code: greedyCode(r, Rr) });
  }
  return {
    n,
    blocks,
    p: blocks.reduce((s, b) => s + b.R, 0),
    size: blocks.reduce((s, b) => s * b.code.length, 1),
  };
}

/** code words of the concatenated code, in lexicographic order of block indices. */
export function* codeWords(plan: CodePlan): Generator<Uint8Array> {
  const idx = new Array<number>(plan.blocks.length).fill(0);
  for (;;) {
    const word = new Uint8Array(plan.n);
    let off = 0;
    plan.blocks.forEach((b, i) => {
      word.set(indexToBits(b.code[idx[i]], b.len), off);
      off += b.len;
    });
    yield word;
    let i = plan.blocks.length - 1;
    while (i >= 0 && ++idx[i] === plan.blocks[i].code.length) idx[i--] = 0;
    if (i < 0) return;
  }
}

/** hamming (sphere-packing) lower bound on the size of any covering code of length n, radius R. */
export const hammingBound = (n: number, R: number): number =>
  Math.ceil(2 ** n / ballSize(n, R));
