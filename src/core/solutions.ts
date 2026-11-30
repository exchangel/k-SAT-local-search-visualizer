import { bitsToIndex, indexToBits } from "./assignment";
import { Evaluator } from "./evaluator";
import type { Formula } from "./formula";

/** All satisfying assignments as indices, enumerated in Gray-code order (one flip per step). */
export function allSolutions(f: Formula): number[] {
  const ev = new Evaluator(f);
  const out: number[] = [];
  const total = 2 ** f.n;
  for (let i = 0; i < total; i++) {
    if (i > 0) ev.flip(f.n - 1 - Math.log2(i & -i));
    if (ev.isSat()) out.push(bitsToIndex(ev.alpha));
  }
  return out.sort((a, b) => a - b);
}

/** d*(α): distance to the nearest solution, or -1 if there is none. */
export function nearestSolutionDistance(
  alphaIdx: number,
  solutions: number[],
): number {
  let best = -1;
  for (const s of solutions) {
    let x = alphaIdx ^ s;
    let d = 0;
    while (x) {
      x &= x - 1;
      d++;
    }
    if (best < 0 || d < best) best = d;
  }
  return best;
}

export const solutionBits = (idx: number, n: number) => indexToBits(idx, n);
