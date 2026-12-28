import type { Formula } from "../core/formula";
import { codePlan, codeWords } from "./coveringCode";
import type { LocalSearchOptions } from "./localsearch";
import { localSearch, newScratch } from "./localsearch";
import type { AlgoOutput } from "./lsFixed";
import type { RunOptions } from "./run";
import { Run, guarded } from "./run";

export interface LsCodeParams extends LocalSearchOptions {
  n0: number;
  R: number;
}

/** section 5.3: localsearch from every word of a covering code; deterministic. */
export function lsCode(
  f: Formula,
  params: LsCodeParams,
  opts: RunOptions,
): AlgoOutput {
  const run = new Run(f, opts);
  const plan = codePlan(f.n, params.n0, params.R);
  const result = guarded(run, () => {
    const scratch = newScratch(f.n);
    let i = 0;
    for (const word of codeWords(plan)) {
      run.ev.setAlpha(word);
      run.start = i;
      run.p = plan.p;
      if (run.tracing)
        run.emit(
          {
            type: "start",
            alpha: run.alphaStr(),
            index: i,
            total: plan.size,
            p: plan.p,
          },
          "M2",
        );
      if (localSearch(run, plan.p, params, scratch)) {
        if (run.tracing)
          run.emit({ type: "success", alpha: run.alphaStr() }, "M3");
        return true;
      }
      i++;
    }
    if (run.tracing) run.emit({ type: "fail", cut: false }, "M4");
    return false;
  });
  return { result, trace: run.trace };
}
