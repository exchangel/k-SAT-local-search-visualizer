import type { AlgoId } from "../algorithms";

export interface CompareConfig {
  nMin: number;
  nMax: number;
  nStep: number;
  k: number;
  instance: "planted" | "unsat";
  /** clauses per variable, m = round(ratio · n). */
  ratio: number;
  c: number;
  reps: number;
  budget: number;
  lengthFactor: 1 | 3;
  n0: number;
  R: number;
  algos: AlgoId[];
  maxN: Record<AlgoId, number>;
  seed: number;
}

export type WorkerMsg =
  | {
      type: "point";
      algo: AlgoId;
      n: number;
      rep: number;
      evals: number;
      flips: number;
      found: boolean;
      aborted: boolean;
    }
  | { type: "progress"; done: number; total: number; algo: AlgoId; n: number }
  | { type: "done" }
  | { type: "error"; message: string };
