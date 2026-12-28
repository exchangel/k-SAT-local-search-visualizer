export type ClauseChoice = "first" | "shortest" | "random";

/** events every algorithm emits in learning mode. the views only replay these. */
export type Ev =
  | { type: "start"; alpha: string; index: number; total: number; p: number }
  | {
      type: "call";
      node: number;
      parent: number;
      via: number;
      back: boolean;
      p: number;
      alpha: string;
    }
  | { type: "evaluate"; alpha: string; sat: boolean; falseCount: number }
  | { type: "pickClause"; clause: number; frozen: number[] }
  | {
      type: "flip";
      v: number;
      from: string;
      to: string;
      back: boolean;
      good: boolean | null;
    }
  | {
      type: "return";
      node: number;
      value: boolean;
      reason: "sat" | "radius" | "children" | "frozen";
    }
  | { type: "restart"; index: number; total: number; alpha: string }
  | { type: "success"; alpha: string }
  | { type: "fail"; cut: boolean };

/** state after the event, so the views can jump to any index without replaying. */
export interface Snap {
  alpha: string;
  line: string;
  evals: number;
  flips: number;
  depth: number;
  p: number | null;
  start: number;
  step: number;
  j: number | null;
  clause: number;
  node: number;
}

export interface TraceEntry {
  ev: Ev;
  s: Snap;
}

export interface RunResult {
  found: boolean;
  solution: string | null;
  evals: number;
  flips: number;
  /** stopped by the evaluation budget (comparison) or the event limit (learning). */
  aborted: boolean;
}

export class BudgetExceeded extends Error {
  constructor() {
    super("budget exceeded");
  }
}
