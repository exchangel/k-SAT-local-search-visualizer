import type { Run } from "./run";
import type { ClauseChoice } from "./types";

export interface LocalSearchOptions {
  choice: ClauseChoice;
  /** "einfrieren" (p. 97): a variable flipped on the current path is never flipped again below it. */
  freeze: boolean;
}

/** per-run scratch arrays for localsearch: frozen variables and flips on the current path. */
export interface LsScratch {
  frozen: Uint8Array;
  onPath: Uint8Array;
}

export const newScratch = (n: number): LsScratch => ({
  frozen: new Uint8Array(n),
  onPath: new Uint8Array(n),
});

function chooseClause(
  run: Run,
  opts: LocalSearchOptions,
  frozen: Uint8Array | null,
): number {
  if (opts.choice === "random") return run.ev.randomFalse(run.rng);
  if (opts.choice === "shortest") return run.ev.shortestFalse(frozen);
  return run.ev.firstFalse();
}

/**
 * localsearch(F, α, p) from section 5.1: is there a solution within hamming distance p of α?
 * α lives in run.ev; it is restored before returning false, so the caller sees its own α again.
 */
export function localSearch(
  run: Run,
  p: number,
  opts: LocalSearchOptions,
  scratch: LsScratch,
  parent = -1,
  via = 0,
  back = false,
): boolean {
  const node = run.nextNode++;
  const savedNode = run.node;
  const savedP = run.p;
  const savedClause = run.clause;
  run.node = node;
  run.p = p;
  run.clause = -1;
  if (run.tracing)
    run.emit(
      { type: "call", node, parent, via, back, p, alpha: run.alphaStr() },
      "L0",
    );

  const sat = run.evaluate();
  if (run.tracing)
    run.emit(
      {
        type: "evaluate",
        alpha: run.alphaStr(),
        sat,
        falseCount: run.ev.falseCount(),
      },
      "L1",
    );
  if (sat) {
    if (run.tracing)
      run.emit({ type: "return", node, value: true, reason: "sat" }, "L1");
    return true;
  }
  if (p === 0) {
    if (run.tracing)
      run.emit({ type: "return", node, value: false, reason: "radius" }, "L2");
    run.node = savedNode;
    run.p = savedP;
    run.clause = savedClause;
    return false;
  }

  const frozen = opts.freeze ? scratch.frozen : null;
  const ci = chooseClause(run, opts, frozen);
  const clause = run.ev.clauses[ci];
  run.clause = ci;
  const frozenVars = frozen
    ? Array.from(clause, (l) => Math.abs(l)).filter((v) => frozen[v - 1])
    : [];
  if (run.tracing)
    run.emit({ type: "pickClause", clause: ci, frozen: frozenVars }, "L3");

  for (const lit of clause) {
    const v = Math.abs(lit) - 1;
    if (frozen && frozen[v]) continue;
    const from = run.tracing ? run.alphaStr() : "";
    const isBack = scratch.onPath[v] > 0;
    run.flip(v);
    run.depth++;
    if (run.tracing)
      run.emit(
        {
          type: "flip",
          v: v + 1,
          from,
          to: run.alphaStr(),
          back: isBack,
          good: null,
        },
        "L5",
      );
    scratch.onPath[v]++;
    const wasFrozen = frozen ? frozen[v] : 0;
    if (frozen) frozen[v] = 1;

    const found = localSearch(run, p - 1, opts, scratch, node, v + 1, isBack);

    scratch.onPath[v]--;
    if (frozen) frozen[v] = wasFrozen;
    run.depth--;
    if (found) return true;
    run.restore(v);
  }

  const allFrozen =
    frozen !== null &&
    clause.length > 0 &&
    frozenVars.length === new Set(Array.from(clause, (l) => Math.abs(l))).size;
  if (run.tracing)
    run.emit(
      {
        type: "return",
        node,
        value: false,
        reason: allFrozen ? "frozen" : "children",
      },
      "L7",
    );
  run.node = savedNode;
  run.p = savedP;
  run.clause = savedClause;
  return false;
}
