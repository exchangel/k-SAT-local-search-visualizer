import { describe, expect, it } from "vitest";
import { ALGO_IDS, defaultParams, runAlgorithm } from "../src/algorithms";
import {
  codePlan,
  codeWords,
  greedyCode,
  hammingBound,
} from "../src/algorithms/coveringCode";
import { localSearch, newScratch } from "../src/algorithms/localsearch";
import { lsFixed } from "../src/algorithms/lsFixed";
import { Run } from "../src/algorithms/run";
import type { ClauseChoice } from "../src/algorithms/types";
import { indexToBits, popcount, stringToBits } from "../src/core/assignment";
import type { Formula } from "../src/core/formula";
import {
  exampleFormula,
  plantedKSat,
  randomKSat,
  unsatKSat,
} from "../src/core/generators";
import { mulberry32 } from "../src/core/prng";
import { allSolutions } from "../src/core/solutions";
import { worstCaseEvals } from "../src/analysis/theory";

function formulas(): Formula[] {
  const out: Formula[] = [exampleFormula()];
  for (let n = 3; n <= 8; n++)
    for (const [k, ratio] of [
      [3, 4.3],
      [3, 2],
      [2, 1.5],
    ] as const) {
      if (n < k) continue;
      out.push(randomKSat(n, k, Math.round(ratio * n), mulberry32(n * 31 + k)));
    }
  out.push(unsatKSat(6, 3, 12, mulberry32(1)));
  return out;
}

describe("localsearch against brute force", () => {
  const choices: ClauseChoice[] = ["first", "shortest", "random"];
  for (const freeze of [false, true])
    it(`finds a solution iff one lies within distance p (freeze = ${freeze})`, () => {
      for (const f of formulas()) {
        const sols = allSolutions(f);
        for (let a = 0; a < 2 ** f.n; a++)
          for (let p = 0; p <= f.n; p++) {
            const expected = sols.some((s) => popcount(s ^ a) <= p);
            const choice = choices[(a + p) % 3];
            const run = new Run(f, { rng: mulberry32(a * 13 + p) });
            run.ev.setAlpha(indexToBits(a, f.n));
            const found = localSearch(
              run,
              p,
              { choice, freeze },
              newScratch(f.n),
            );
            expect(found).toBe(expected);
            if (found) expect(run.ev.isSat()).toBe(true);
            else expect(run.ev.alpha).toEqual(indexToBits(a, f.n));
          }
      }
    });
});

describe("preset trace", () => {
  it("localsearch(F, 0110, 2): flip x2 → 0010 → flip x2 (back, fails) → flip x3 → 0000 ✓", () => {
    const f = exampleFormula();
    const run = new Run(f, { rng: mulberry32(1), trace: true });
    run.ev.setAlpha(stringToBits("0110"));
    expect(
      localSearch(run, 2, { choice: "first", freeze: false }, newScratch(4)),
    ).toBe(true);
    const flips = run
      .trace!.filter((e) => e.ev.type === "flip")
      .map((e) => e.ev);
    expect(flips).toMatchObject([
      { v: 2, from: "0110", to: "0010", back: false },
      { v: 2, from: "0010", to: "0110", back: true },
      { v: 3, from: "0010", to: "0000", back: false },
    ]);
    expect(run.ev.alpha).toEqual(stringToBits("0000"));
  });
});

describe("covering codes", () => {
  for (const [n0, R] of [
    [4, 1],
    [8, 2],
    [12, 3],
    [5, 1],
    [3, 0],
  ])
    it(`(${n0}, ${R}): every word lies within distance R of a code word`, () => {
      const code = greedyCode(n0, R);
      expect(code.length).toBeGreaterThanOrEqual(hammingBound(n0, R));
      for (let w = 0; w < 2 ** n0; w++)
        expect(code.some((c) => popcount(c ^ w) <= R)).toBe(true);
    });

  it("the concatenated code covers {0,1}ⁿ with radius p", () => {
    for (const [n, n0, R] of [
      [9, 4, 1],
      [10, 8, 2],
      [7, 12, 3],
    ]) {
      const plan = codePlan(n, n0, R);
      const words = [...codeWords(plan)];
      expect(words.length).toBe(plan.size);
      const idx = words.map((w) => w.reduce((a, b) => a * 2 + b, 0));
      for (let x = 0; x < 2 ** n; x++)
        expect(idx.some((c) => popcount(c ^ x) <= plan.p)).toBe(true);
    }
  });
});

describe("exact counts on unsatisfiable formulas", () => {
  for (const k of [3, 4])
    for (const n of [k, 6, 9, 11])
      it(`k = ${k}, n = ${n}`, () => {
        const f = unsatKSat(n, k, Math.max(2 ** k, 4 * n), mulberry32(n + k));
        const params = defaultParams();
        params["ls-random"].c = 2;
        params.schoening.c = 2;
        for (const id of ALGO_IDS) {
          for (const order of ["lex", "gray", "random"] as const) {
            if (id !== "naive" && order !== "lex") continue;
            params.naive.order = order;
            const { result } = runAlgorithm(id, f, k, params, {
              rng: mulberry32(5),
            });
            expect(result.found).toBe(false);
            expect(result.evals).toBe(worstCaseEvals(id, n, k, params));
          }
        }
      });

  it("budget stops a run and marks it aborted", () => {
    const f = unsatKSat(12, 3, 40, mulberry32(2));
    const { result } = runAlgorithm("naive", f, 3, defaultParams(), {
      rng: mulberry32(1),
      budget: 100,
    });
    expect(result).toMatchObject({ aborted: true, evals: 100, found: false });
  });

  it("reproduces the reference values (k = 3, c = 20, L = n)", () => {
    const params = defaultParams();
    params["ls-random"].c = 20;
    params.schoening.c = 20;
    const rel = (a: number, b: number) => Math.abs(a - b) / b;
    const ref: Record<number, [number, number, number, number]> = {
      10: [1.0e3, 7.3e2, 4.8e3, 3.6e3],
      20: [1.05e6, 1.8e5, 3.5e5, 1.3e5],
      30: [1.1e9, 4.3e7, 2.5e7, 3.4e6],
      40: [1.1e12, 1.05e10, 1.6e9, 8.0e7],
    };
    for (const [n, vals] of Object.entries(ref)) {
      const got = (
        ["naive", "ls-fixed", "ls-random", "schoening"] as const
      ).map((id) => worstCaseEvals(id, Number(n), 3, params));
      got.forEach((g, i) => expect(rel(g, vals[i])).toBeLessThan(0.06));
    }
  });
});

describe("satisfiable formulas", () => {
  it("every algorithm finds the planted solution region and returns a real solution", () => {
    const a0 = stringToBits("01101001");
    const f = plantedKSat(8, 3, 34, a0, mulberry32(9));
    const params = defaultParams();
    params["ls-random"].c = 20;
    params.schoening.c = 20;
    params.schoening.lengthFactor = 3;
    for (const id of ALGO_IDS) {
      const { result } = runAlgorithm(id, f, 3, params, { rng: mulberry32(4) });
      expect(result.found).toBe(true);
      const sols = allSolutions(f);
      expect(sols).toContain(parseInt(result.solution!, 2));
    }
  });

  it("5.1 trace replays consistently: every flip starts from the previous α", () => {
    const { trace } = lsFixed(
      exampleFormula(),
      { p: null, choice: "first", freeze: false },
      { rng: mulberry32(1), trace: true },
    );
    let prevAlpha = "";
    for (const e of trace!) {
      if (e.ev.type === "flip") expect(e.ev.to).toBe(e.s.alpha);
      if (e.ev.type === "call") expect(e.ev.alpha).toBe(e.s.alpha);
      prevAlpha = e.s.alpha;
    }
    expect(prevAlpha).toBe("0000");
  });
});
