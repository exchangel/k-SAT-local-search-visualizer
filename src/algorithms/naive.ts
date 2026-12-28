import { indexToBits } from "../core/assignment";
import type { Formula } from "../core/formula";
import type { AlgoOutput } from "./lsFixed";
import type { RunOptions } from "./run";
import { Run, guarded } from "./run";

export type NaiveOrder = "lex" | "gray" | "random";

export interface NaiveParams {
  order: NaiveOrder;
}

/** order in which the 2ⁿ assignments are tried, as indices (x1 = most significant bit). */
export function naiveOrder(
  n: number,
  order: NaiveOrder,
  rng: { int(n: number): number },
): number[] {
  const total = 2 ** n;
  const seq = Array.from({ length: total }, (_, i) =>
    order === "gray" ? i ^ (i >> 1) : i,
  );
  if (order === "random") {
    for (let i = total - 1; i > 0; i--) {
      const j = rng.int(i + 1);
      [seq[i], seq[j]] = [seq[j], seq[i]];
    }
  }
  return seq;
}

/** tries all 2ⁿ assignments. gray code order needs only one flip per step. */
export function naive(
  f: Formula,
  params: NaiveParams,
  opts: RunOptions,
): AlgoOutput {
  const run = new Run(f, opts);
  const n = f.n;
  const result = guarded(run, () => {
    if (params.order === "gray") {
      // streamed so that large n needs no 2ⁿ-sized array.
      const total = 2 ** n;
      for (let i = 0; i < total; i++) {
        if (i > 0) run.flip(n - 1 - Math.log2(i & -i));
        run.step = i;
        if (testCurrent(run)) return true;
      }
    } else {
      const seq = naiveOrder(n, params.order, run.rng);
      run.ev.setAlpha(indexToBits(seq[0], n));
      for (let i = 0; i < seq.length; i++) {
        if (i > 0) {
          const diff = seq[i] ^ seq[i - 1];
          for (let b = 0; b < n; b++) if (diff & (1 << b)) run.flip(n - 1 - b);
        }
        run.step = i;
        if (testCurrent(run)) return true;
      }
    }
    if (run.tracing) run.emit({ type: "fail", cut: false }, "N3");
    return false;
  });
  return { result, trace: run.trace };
}

function testCurrent(run: Run): boolean {
  const sat = run.evaluate();
  if (run.tracing)
    run.emit(
      {
        type: "evaluate",
        alpha: run.alphaStr(),
        sat,
        falseCount: run.ev.falseCount(),
      },
      "N2",
    );
  if (sat && run.tracing)
    run.emit({ type: "success", alpha: run.alphaStr() }, "N2");
  return sat;
}
