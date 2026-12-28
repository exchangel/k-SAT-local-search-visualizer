import { ALGO_IDS, runAlgorithm, type AlgoId } from "../algorithms";
import { plantedKSat, randomBits, unsatKSat } from "../core/generators";
import { mixSeed, mulberry32 } from "../core/prng";
import { compareParams } from "./compareParams";
import type { CompareConfig, WorkerMsg } from "./protocol";

// typed loosely: the DOM and WebWorker libs cannot both be loaded in one tsconfig.
const ctx = self as unknown as {
  postMessage(m: WorkerMsg): void;
  onmessage: ((e: MessageEvent<CompareConfig>) => void) | null;
};

ctx.onmessage = (e) => {
  try {
    run(e.data);
  } catch (err) {
    ctx.postMessage({
      type: "error",
      message: err instanceof Error ? err.message : String(err),
    });
  }
};

function run(cfg: CompareConfig): void {
  const params = compareParams(cfg);
  const ns: number[] = [];
  for (let n = cfg.nMin; n <= cfg.nMax; n += cfg.nStep) ns.push(n);
  // an unsatisfiable formula is handled identically on every repetition, so one run suffices.
  const reps = cfg.instance === "unsat" ? 1 : cfg.reps;
  const active = (algo: AlgoId, n: number) => n <= cfg.maxN[algo];
  const total = ns.reduce(
    (acc, n) => acc + reps * cfg.algos.filter((a) => active(a, n)).length,
    0,
  );
  const gaveUp = new Set<AlgoId>();
  let done = 0;

  for (const n of ns) {
    const m = Math.max(
      cfg.instance === "unsat" ? 2 ** cfg.k : 1,
      Math.round(cfg.ratio * n),
    );
    const abortedAll = new Map<AlgoId, number>();
    for (let rep = 0; rep < reps; rep++) {
      // the same formula goes to every algorithm.
      const rng = mulberry32(mixSeed(cfg.seed, n, rep, cfg.k));
      const formula =
        cfg.instance === "unsat"
          ? unsatKSat(n, cfg.k, m, rng)
          : plantedKSat(n, cfg.k, m, randomBits(n, rng), rng);
      for (const algo of cfg.algos) {
        if (!active(algo, n)) continue;
        done++;
        if (gaveUp.has(algo)) continue;
        ctx.postMessage({ type: "progress", done, total, algo, n });
        const { result } = runAlgorithm(algo, formula, cfg.k, params, {
          rng: mulberry32(
            mixSeed(cfg.seed, n, rep, 101 + ALGO_IDS.indexOf(algo)),
          ),
          budget: cfg.budget,
        });
        ctx.postMessage({
          type: "point",
          algo,
          n,
          rep,
          evals: result.evals,
          flips: result.flips,
          found: result.found,
          aborted: result.aborted,
        });
        if (result.aborted)
          abortedAll.set(algo, (abortedAll.get(algo) ?? 0) + 1);
      }
    }
    // counts only grow with n: once every repetition hit the budget, larger n would too.
    for (const [algo, cnt] of abortedAll) if (cnt === reps) gaveUp.add(algo);
  }
  ctx.postMessage({
    type: "progress",
    done: total,
    total,
    algo: cfg.algos[0],
    n: cfg.nMax,
  });
  ctx.postMessage({ type: "done" });
}
