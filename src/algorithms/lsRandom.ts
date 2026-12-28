import type { Formula } from "../core/formula";
import { randomBits } from "../core/generators";
import { ballSize } from "../core/hamming";
import type { LocalSearchOptions } from "./localsearch";
import { localSearch, newScratch } from "./localsearch";
import type { AlgoOutput } from "./lsFixed";
import type { RunOptions } from "./run";
import { Run, guarded } from "./run";

export interface LsRandomParams extends LocalSearchOptions {
  /** radius as a fraction of n; p = ⌊δn⌋. */
  delta: number;
  /** safety constant: t = ⌈c · 2ⁿ / |H_p|⌉ gives error probability ≤ e^{-c}. */
  c: number;
  /** overrides the derived t when set. */
  t: number | null;
}

export const lsRandomRadius = (n: number, delta: number): number =>
  Math.floor(delta * n + 1e-9);

export function lsRandomStarts(
  n: number,
  params: Pick<LsRandomParams, "delta" | "c" | "t">,
): number {
  if (params.t !== null) return params.t;
  return Math.max(
    1,
    Math.ceil(
      (params.c * 2 ** n) / ballSize(n, lsRandomRadius(n, params.delta)) - 1e-9,
    ),
  );
}

/** section 5.2: localsearch from t uniformly random start assignments. */
export function lsRandom(
  f: Formula,
  params: LsRandomParams,
  opts: RunOptions,
): AlgoOutput {
  const run = new Run(f, opts);
  const p = lsRandomRadius(f.n, params.delta);
  const t = lsRandomStarts(f.n, params);
  const result = guarded(run, () => {
    const scratch = newScratch(f.n);
    for (let i = 0; i < t; i++) {
      run.ev.setAlpha(randomBits(f.n, run.rng));
      run.start = i;
      run.p = p;
      if (run.tracing)
        run.emit(
          { type: "start", alpha: run.alphaStr(), index: i, total: t, p },
          "M2",
        );
      if (localSearch(run, p, params, scratch)) {
        if (run.tracing)
          run.emit({ type: "success", alpha: run.alphaStr() }, "M3");
        return true;
      }
    }
    if (run.tracing) run.emit({ type: "fail", cut: false }, "M4");
    return false;
  });
  return { result, trace: run.trace };
}
