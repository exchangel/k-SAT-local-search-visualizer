import { bitsToString } from "../core/assignment";
import { Evaluator } from "../core/evaluator";
import type { Formula } from "../core/formula";
import type { Rng } from "../core/prng";
import type { Ev, RunResult, TraceEntry } from "./types";
import { BudgetExceeded } from "./types";

export interface RunOptions {
  rng: Rng;
  /** Maximum number of evaluations before the run is aborted. */
  budget?: number;
  /** Record an event trace (learning mode). */
  trace?: boolean;
  /** Maximum number of trace events; the run stops early when it is reached. */
  traceLimit?: number;
  /** Target solution α₀, used for the Markov chain state j in Schöning's walk. */
  alpha0?: Uint8Array | null;
}

/** Shared bookkeeping for one algorithm run: counters, budget and (optionally) the trace. */
export class Run {
  readonly ev: Evaluator;
  readonly rng: Rng;
  readonly trace: TraceEntry[] | null;
  readonly tracing: boolean;
  readonly alpha0: Uint8Array | null;
  private readonly budget: number;
  private readonly traceLimit: number;
  evals = 0;
  flips = 0;
  depth = 0;
  p: number | null = null;
  start = -1;
  step = -1;
  j: number | null = null;
  clause = -1;
  node = -1;
  nextNode = 0;

  constructor(f: Formula, opts: RunOptions) {
    this.ev = new Evaluator(f);
    this.rng = opts.rng;
    this.budget = opts.budget ?? Infinity;
    this.trace = opts.trace ? [] : null;
    this.tracing = this.trace !== null;
    this.traceLimit = opts.traceLimit ?? 50000;
    this.alpha0 = opts.alpha0 ?? null;
  }

  get n(): number {
    return this.ev.n;
  }

  alphaStr(): string {
    return bitsToString(this.ev.alpha);
  }

  emit(ev: Ev, line: string): void {
    if (!this.trace) return;
    if (this.trace.length >= this.traceLimit) throw new BudgetExceeded();
    this.trace.push({
      ev,
      s: {
        alpha: this.alphaStr(),
        line,
        evals: this.evals,
        flips: this.flips,
        depth: this.depth,
        p: this.p,
        start: this.start,
        step: this.step,
        j: this.j,
        clause: this.clause,
        node: this.node,
      },
    });
  }

  /** One evaluation = one test "does α satisfy F?". */
  evaluate(): boolean {
    if (this.evals >= this.budget) throw new BudgetExceeded();
    this.evals++;
    return this.ev.isSat();
  }

  flip(v: number): void {
    this.flips++;
    this.ev.flip(v);
  }

  /** Flip used only to restore α while backtracking; the book copies α instead, so it is not counted. */
  restore(v: number): void {
    this.ev.flip(v);
  }

  result(found: boolean, aborted = false): RunResult {
    return {
      found,
      solution: found ? this.alphaStr() : null,
      evals: this.evals,
      flips: this.flips,
      aborted,
    };
  }
}

/** Runs `body`; a BudgetExceeded becomes an aborted result instead of an exception. */
export function guarded(run: Run, body: () => boolean): RunResult {
  try {
    const found = body();
    return run.result(found);
  } catch (e) {
    if (!(e instanceof BudgetExceeded)) throw e;
    if (run.trace && run.trace.length > 0)
      run.trace.push({
        ev: { type: "fail", cut: true },
        s: { ...run.trace[run.trace.length - 1].s, line: "" },
      });
    return run.result(false, true);
  }
}
