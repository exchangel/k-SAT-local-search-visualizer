import { describe, expect, it } from "vitest";
import { schoening } from "../src/algorithms/schoening";
import {
  bestBase52,
  bestDelta,
  base52,
  base54,
  h,
} from "../src/analysis/entropy";
import {
  binomialStart,
  hittingProbabilities,
  pointStart,
  remainingMass,
  runSuccessProbability,
} from "../src/analysis/markov";
import { mulberry32 } from "../src/core/prng";

describe("entropy and bases", () => {
  it("h(1/2) = 1 and the 5.2 base is minimal at δ = 1/(k+1)", () => {
    expect(h(0.5)).toBeCloseTo(1, 12);
    for (const k of [3, 4, 5, 8]) {
      expect(base52(k, bestDelta(k))).toBeCloseTo(bestBase52(k), 10);
      expect(base52(k, bestDelta(k) + 0.02)).toBeGreaterThan(bestBase52(k));
      expect(base52(k, bestDelta(k) - 0.02)).toBeGreaterThan(bestBase52(k));
    }
    expect(bestBase52(3)).toBe(1.5);
    expect(base54(3)).toBeCloseTo(4 / 3, 12);
  });
});

describe("Markov chain DP", () => {
  it("absorbed + remaining mass sums to 1", () => {
    for (const k of [3, 4])
      for (const start of [binomialStart(10), pointStart(4)]) {
        const steps = 30;
        const hit = hittingProbabilities(k, start, steps);
        const total =
          hit.reduce((a, b) => a + b, 0) + remainingMass(k, start, steps);
        expect(total).toBeCloseTo(1, 12);
      }
  });

  it("matches a Monte Carlo simulation of the chain", () => {
    const k = 3;
    const d = 3;
    const steps = 12;
    const exact = hittingProbabilities(k, pointStart(d), steps).reduce(
      (a, b) => a + b,
      0,
    );
    const rng = mulberry32(42);
    let hits = 0;
    const N = 200000;
    for (let i = 0; i < N; i++) {
      let j = d;
      for (let s = 0; s < steps && j > 0; s++) j += rng.next() < 1 / k ? -1 : 1;
      if (j === 0) hits++;
    }
    expect(Math.abs(hits / N - exact)).toBeLessThan(0.005);
  });

  it("the chain state j stays an upper bound of the real distance d in the walk", () => {
    const f = {
      n: 6,
      clauses: [
        [1, 2, 3],
        [-1, 4, 5],
        [2, -4, 6],
        [-3, -5, -6],
        [1, -2, 6],
        [3, 4, -5],
      ],
    };
    const alpha0 = new Uint8Array([1, 1, 1, 1, 0, 0]);
    const { trace } = schoening(
      f,
      3,
      { lengthFactor: 3, c: 5, t: null, choice: "random", startDistance: null },
      { rng: mulberry32(3), trace: true, alpha0 },
    );
    for (const e of trace!) {
      if (e.s.j === null) continue;
      const d = [...e.s.alpha].filter(
        (ch, i) => Number(ch) !== alpha0[i],
      ).length;
      expect(e.s.j).toBeGreaterThanOrEqual(d);
    }
  });

  it("q grows with the run length L", () => {
    expect(runSuccessProbability(20, 3, 60)).toBeGreaterThan(
      runSuccessProbability(20, 3, 20),
    );
  });
});
