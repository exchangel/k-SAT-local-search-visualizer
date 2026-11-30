import {
  defaultParams,
  runAlgorithm,
  type AlgoId,
  type AllParams,
} from "../../algorithms";
import { codePlan, type CodePlan } from "../../algorithms/coveringCode";
import type { RunResult, TraceEntry } from "../../algorithms/types";
import {
  bitsToString,
  indexToBits,
  isBitString,
  stringToBits,
} from "../../core/assignment";
import type { Formula } from "../../core/formula";
import { maxWidth } from "../../core/formula";
import {
  exampleFormula,
  plantedKSat,
  randomBits,
  randomKSat,
  unsatKSat,
} from "../../core/generators";
import { parseFormula } from "../../core/parse";
import { mixSeed, mulberry32 } from "../../core/prng";
import { allSolutions } from "../../core/solutions";
import type { Key } from "../../i18n";

export type InstanceType =
  "example" | "random" | "planted" | "unsat" | "manual";
export type LearnTab = AlgoId | "theory";

export const LEARN_MAX_N = 8;

export interface InstanceSettings {
  type: InstanceType;
  n: number;
  k: number;
  m: number;
  seed: number;
  /** Planted solution as a bit string, or "random". */
  alpha0: string;
  manual: string;
}

export interface LearnSettings {
  tab: LearnTab;
  instance: InstanceSettings;
  params: AllParams;
  algoSeed: number;
  /** α₀ chosen by the user among the solutions (non-planted instances). */
  target: string | null;
  ballView: "real" | "symbolic";
  showBalls: boolean;
}

export function defaultLearnSettings(): LearnSettings {
  const params = defaultParams();
  params.schoening.c = 2;
  params["ls-random"].c = 2;
  return {
    tab: "ls-fixed",
    instance: {
      type: "planted",
      n: 6,
      k: 3,
      m: 22,
      seed: 7,
      alpha0: "011010",
      manual: "-2 3 4; 2 -3 -4; 1 -2 3",
    },
    params,
    algoSeed: 1,
    target: null,
    ballView: "real",
    showBalls: true,
  };
}

export interface TreeNode {
  id: number;
  parent: number;
  via: number;
  back: boolean;
  p: number;
  alpha: string;
  start: number;
  created: number;
  ended: number;
  value: boolean | null;
  children: number[];
}

export interface StartInfo {
  alpha: string;
  index: number;
  first: number;
}

export interface Session {
  formula: Formula;
  k: number;
  solutions: number[];
  alpha0: string | null;
  error: { key: Key; detail?: string } | null;
  trace: TraceEntry[];
  result: RunResult;
  nodes: TreeNode[];
  starts: StartInfo[];
  plan: CodePlan | null;
  algo: AlgoId;
}

export interface InstanceResult {
  formula: Formula;
  alpha0: string | null;
  error: { key: Key; detail?: string } | null;
}

export function buildInstance(inst: InstanceSettings): InstanceResult {
  const rng = mulberry32(mixSeed(inst.seed, inst.n, inst.k, inst.m));
  const n = Math.max(inst.k, Math.min(LEARN_MAX_N, inst.n));
  switch (inst.type) {
    case "example":
      return { formula: exampleFormula(), alpha0: "0000", error: null };
    case "random":
      return {
        formula: randomKSat(n, inst.k, inst.m, rng),
        alpha0: null,
        error: null,
      };
    case "planted": {
      const a0 = isBitString(inst.alpha0, n)
        ? stringToBits(inst.alpha0)
        : randomBits(n, mulberry32(mixSeed(inst.seed, 99)));
      return {
        formula: plantedKSat(n, inst.k, inst.m, a0, rng),
        alpha0: bitsToString(a0),
        error: null,
      };
    }
    case "unsat":
      return {
        formula: unsatKSat(n, inst.k, Math.max(inst.m, 2 ** inst.k), rng),
        alpha0: null,
        error: null,
      };
    case "manual": {
      const r = parseFormula(inst.manual, LEARN_MAX_N);
      if (!r.ok) {
        const key = `parse.${r.error}` as Key;
        return {
          formula: exampleFormula(),
          alpha0: null,
          error: { key, detail: r.detail },
        };
      }
      return { formula: r.formula, alpha0: null, error: null };
    }
  }
}

export function buildSession(settings: LearnSettings): Session {
  const algo: AlgoId = settings.tab === "theory" ? "ls-fixed" : settings.tab;
  const inst = buildInstance(settings.instance);
  const formula = inst.formula;
  const k = Math.max(1, maxWidth(formula));
  const solutions = allSolutions(formula);
  let alpha0 = inst.alpha0;
  if (!alpha0 || !solutions.includes(parseInt(alpha0, 2))) {
    const wanted =
      settings.target &&
      solutions.includes(parseInt(settings.target, 2)) &&
      settings.target.length === formula.n;
    alpha0 = wanted
      ? settings.target
      : solutions.length
        ? bitsToString(indexToBits(solutions[0], formula.n))
        : null;
  }

  const out = runAlgorithm(algo, formula, k, settings.params, {
    rng: mulberry32(mixSeed(settings.algoSeed, 17)),
    trace: true,
    traceLimit: 40000,
    alpha0: alpha0 ? stringToBits(alpha0) : null,
  });
  const trace = out.trace ?? [];

  const nodes: TreeNode[] = [];
  const starts: StartInfo[] = [];
  trace.forEach((e, i) => {
    const ev = e.ev;
    if (ev.type === "start" || ev.type === "restart")
      starts.push({ alpha: ev.alpha, index: ev.index, first: i });
    if (ev.type === "call") {
      nodes[ev.node] = {
        id: ev.node,
        parent: ev.parent,
        via: ev.via,
        back: ev.back,
        p: ev.p,
        alpha: ev.alpha,
        start: e.s.start,
        created: i,
        ended: Infinity,
        value: null,
        children: [],
      };
      if (ev.parent >= 0) nodes[ev.parent].children.push(ev.node);
    }
    if (ev.type === "return") {
      nodes[ev.node].ended = i;
      nodes[ev.node].value = ev.value;
    }
  });

  const plan =
    algo === "ls-code"
      ? codePlan(
          formula.n,
          settings.params["ls-code"].n0,
          settings.params["ls-code"].R,
        )
      : null;
  return {
    formula,
    k,
    solutions,
    alpha0,
    error: inst.error,
    trace,
    result: out.result,
    nodes,
    starts,
    plan,
    algo,
  };
}

export const cloneSettings = (s: LearnSettings): LearnSettings =>
  JSON.parse(JSON.stringify(s)) as LearnSettings;
