import { codePlan } from "../algorithms/coveringCode";
import type { AlgoId, AllParams } from "../algorithms";
import { lsFixedRadius } from "../algorithms/lsFixed";
import { lsRandomRadius, lsRandomStarts } from "../algorithms/lsRandom";
import { schoeningRuns } from "../algorithms/schoening";
import { treeSize } from "../core/hamming";

/**
 * exact evaluation counts on unsatisfiable k-CNF formulas (all clauses of width k, no freezing).
 * on such formulas every branch fails, so the measured counts must match these numbers exactly.
 */
export function worstCaseEvals(
  id: AlgoId,
  n: number,
  k: number,
  params: AllParams,
): number {
  switch (id) {
    case "naive":
      return 2 ** n;
    case "ls-fixed":
      return 2 * treeSize(k, lsFixedRadius(n, params["ls-fixed"].p));
    case "ls-random": {
      const pr = params["ls-random"];
      return lsRandomStarts(n, pr) * treeSize(k, lsRandomRadius(n, pr.delta));
    }
    case "ls-code": {
      const plan = codePlan(n, params["ls-code"].n0, params["ls-code"].R);
      return plan.size * treeSize(k, plan.p);
    }
    case "schoening":
      return (
        schoeningRuns(n, k, params.schoening) *
        params.schoening.lengthFactor *
        n
      );
  }
}
