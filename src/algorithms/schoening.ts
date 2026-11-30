import { hamming } from "../core/assignment";
import type { Formula } from "../core/formula";
import { bitsAtDistance, randomBits } from "../core/generators";
import type { AlgoOutput } from "./lsFixed";
import type { RunOptions } from "./run";
import { Run, guarded } from "./run";

export interface SchoeningParams {
  /** Steps per run L = factor · n: 1 (book) or 3 (Schöning's paper). */
  lengthFactor: 1 | 3;
  /** Safety constant: t = ⌈c · (2(1 − 1/k))ⁿ⌉. */
  c: number;
  /** Overrides the derived t when set. */
  t: number | null;
  choice: "first" | "random";
  /** Start every run at exactly this distance from α₀ (event E₁); null = uniform start. */
  startDistance: number | null;
}

export function schoeningRuns(
  n: number,
  k: number,
  params: Pick<SchoeningParams, "c" | "t">,
): number {
  if (params.t !== null) return params.t;
  return Math.max(1, Math.ceil(params.c * (2 * (1 - 1 / k)) ** n - 1e-9));
}

/**
 * Section 5.4: t runs of a random walk of L steps. One step = one evaluation; if α is not a
 * solution, a random literal of a falsified clause is flipped.
 */
export function schoening(
  f: Formula,
  k: number,
  params: SchoeningParams,
  opts: RunOptions,
): AlgoOutput {
  const run = new Run(f, opts);
  const L = params.lengthFactor * f.n;
  const t = schoeningRuns(f.n, k, params);
  const alpha0 = run.alpha0;
  const result = guarded(run, () => {
    let step = 0;
    for (let i = 0; i < t; i++) {
      const start =
        alpha0 && params.startDistance !== null
          ? bitsAtDistance(alpha0, params.startDistance, run.rng)
          : randomBits(f.n, run.rng);
      run.ev.setAlpha(start);
      run.start = i;
      run.clause = -1;
      // The Markov chain starts in state j = d(α, α₀) and stays an upper bound for d.
      run.j = alpha0 ? hamming(start, alpha0) : null;
      if (run.tracing)
        run.emit(
          { type: "restart", index: i, total: t, alpha: run.alphaStr() },
          "S2",
        );
      for (let s = 0; s < L; s++) {
        run.step = step++;
        const sat = run.evaluate();
        if (run.tracing)
          run.emit(
            {
              type: "evaluate",
              alpha: run.alphaStr(),
              sat,
              falseCount: run.ev.falseCount(),
            },
            "S4",
          );
        if (sat) {
          if (run.tracing)
            run.emit({ type: "success", alpha: run.alphaStr() }, "S4");
          return true;
        }
        const ci =
          params.choice === "random"
            ? run.ev.randomFalse(run.rng)
            : run.ev.firstFalse();
        run.clause = ci;
        if (run.tracing)
          run.emit({ type: "pickClause", clause: ci, frozen: [] }, "S5");
        const clause = run.ev.clauses[ci];
        const r = run.rng.int(clause.length);
        const v = Math.abs(clause[r]) - 1;
        let good: boolean | null = null;
        if (alpha0 && run.j !== null) {
          // Coupling from the book: one literal of K (the first one where α and α₀ differ) is "good".
          // Picking it (probability 1/k) moves the chain down, anything else moves it up.
          const goodIdx = Array.from(clause).findIndex(
            (l) => run.ev.alpha[Math.abs(l) - 1] !== alpha0[Math.abs(l) - 1],
          );
          good = r === goodIdx;
          run.j += good ? -1 : 1;
        }
        const from = run.tracing ? run.alphaStr() : "";
        run.flip(v);
        if (run.tracing)
          run.emit(
            {
              type: "flip",
              v: v + 1,
              from,
              to: run.alphaStr(),
              back: false,
              good,
            },
            "S6",
          );
      }
    }
    run.clause = -1;
    if (run.tracing) run.emit({ type: "fail", cut: false }, "S7");
    return false;
  });
  return { result, trace: run.trace };
}
