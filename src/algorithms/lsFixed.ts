import type { Formula } from "../core/formula";
import type { LocalSearchOptions } from "./localsearch";
import { localSearch, newScratch } from "./localsearch";
import type { RunOptions } from "./run";
import { Run, guarded } from "./run";
import type { RunResult, TraceEntry } from "./types";

export interface LsFixedParams extends LocalSearchOptions {
  /** radius; null means the book's ⌊n/2⌋, for which the two balls cover {0,1}ⁿ. */
  p: number | null;
}

export const lsFixedRadius = (n: number, p: number | null): number =>
  p ?? Math.floor(n / 2);

export interface AlgoOutput {
  result: RunResult;
  trace: TraceEntry[] | null;
}

/** section 5.1: localsearch from 0ⁿ and from 1ⁿ. */
export function lsFixed(
  f: Formula,
  params: LsFixedParams,
  opts: RunOptions,
): AlgoOutput {
  const run = new Run(f, opts);
  const p = lsFixedRadius(f.n, params.p);
  const result = guarded(run, () => {
    const scratch = newScratch(f.n);
    for (const i of [0, 1]) {
      const line = i === 0 ? "M1" : "M2";
      run.ev.setAlpha(new Uint8Array(f.n).fill(i));
      run.start = i;
      run.p = p;
      if (run.tracing)
        run.emit(
          { type: "start", alpha: run.alphaStr(), index: i, total: 2, p },
          line,
        );
      if (localSearch(run, p, params, scratch)) {
        if (run.tracing)
          run.emit({ type: "success", alpha: run.alphaStr() }, line);
        return true;
      }
    }
    if (run.tracing) run.emit({ type: "fail", cut: false }, "M3");
    return false;
  });
  return { result, trace: run.trace };
}
