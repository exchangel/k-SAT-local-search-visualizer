import type { Formula } from "../core/formula";
import { lsCode, type LsCodeParams } from "./lsCode";
import { lsFixed, type AlgoOutput, type LsFixedParams } from "./lsFixed";
import { lsRandom, type LsRandomParams } from "./lsRandom";
import { naive, type NaiveParams } from "./naive";
import type { RunOptions } from "./run";
import { schoening, type SchoeningParams } from "./schoening";

export type AlgoId =
  "naive" | "ls-fixed" | "ls-random" | "ls-code" | "schoening";
export const ALGO_IDS: AlgoId[] = [
  "naive",
  "ls-fixed",
  "ls-random",
  "ls-code",
  "schoening",
];

export interface AllParams {
  naive: NaiveParams;
  "ls-fixed": LsFixedParams;
  "ls-random": LsRandomParams;
  "ls-code": LsCodeParams;
  schoening: SchoeningParams;
}

export const defaultParams = (): AllParams => ({
  naive: { order: "lex" },
  "ls-fixed": { p: null, choice: "first", freeze: false },
  "ls-random": { delta: 0.25, c: 1, t: null, choice: "first", freeze: false },
  "ls-code": { n0: 4, R: 1, choice: "first", freeze: false },
  schoening: {
    lengthFactor: 1,
    c: 1,
    t: null,
    choice: "random",
    startDistance: null,
  },
});

export function runAlgorithm(
  id: AlgoId,
  f: Formula,
  k: number,
  params: AllParams,
  opts: RunOptions,
): AlgoOutput {
  switch (id) {
    case "naive":
      return naive(f, params.naive, opts);
    case "ls-fixed":
      return lsFixed(f, params["ls-fixed"], opts);
    case "ls-random":
      return lsRandom(f, params["ls-random"], opts);
    case "ls-code":
      return lsCode(f, params["ls-code"], opts);
    case "schoening":
      return schoening(f, k, params.schoening, opts);
  }
}

export type { AlgoOutput };
