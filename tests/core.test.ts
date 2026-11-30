import { describe, expect, it } from "vitest";
import {
  bitsToString,
  hamming,
  indexToBits,
  stringToBits,
} from "../src/core/assignment";
import { Evaluator } from "../src/core/evaluator";
import { falsifiedClauses, satisfies } from "../src/core/formula";
import {
  exampleFormula,
  plantedKSat,
  randomKSat,
  unsatKSat,
} from "../src/core/generators";
import { ballMembers, ballSize, binom } from "../src/core/hamming";
import { parseFormula } from "../src/core/parse";
import { mulberry32 } from "../src/core/prng";
import { allSolutions } from "../src/core/solutions";

describe("assignments", () => {
  it("round-trips between index, bits and string", () => {
    expect(bitsToString(indexToBits(6, 4))).toBe("0110");
    expect(hamming(stringToBits("0110"), stringToBits("0000"))).toBe(2);
  });
});

describe("Hamming balls", () => {
  it("|H_p| = Σ C(n, i) matches enumeration", () => {
    for (let n = 1; n <= 10; n++)
      for (let p = 0; p <= n; p++) {
        expect(ballMembers(5 % 2 ** n, n, p).length).toBe(ballSize(n, p));
      }
    expect(binom(40, 20)).toBe(137846528820);
  });

  it("balls of radius n/2 around 0ⁿ and 1ⁿ cover {0,1}ⁿ (n = 4: 11 + 11 − 6 = 16)", () => {
    const a = ballMembers(0, 4, 2);
    const b = ballMembers(15, 4, 2);
    const overlap = a.filter((x) => b.includes(x)).length;
    expect([a.length, b.length, overlap]).toEqual([11, 11, 6]);
    expect(new Set([...a, ...b]).size).toBe(16);
  });
});

describe("generators", () => {
  it("planted formulas are satisfied by α₀", () => {
    const rng = mulberry32(7);
    const a0 = stringToBits("1011001");
    const f = plantedKSat(7, 3, 40, a0, rng);
    expect(satisfies(f, a0)).toBe(true);
    expect(
      f.clauses.every(
        (c) => c.length === 3 && new Set(c.map(Math.abs)).size === 3,
      ),
    ).toBe(true);
  });

  it("the unsatisfiable construction has no solution", () => {
    for (const k of [3, 4])
      expect(allSolutions(unsatKSat(8, k, 30, mulberry32(k)))).toEqual([]);
  });

  it("the example has the solution 0000", () => {
    expect(
      allSolutions(exampleFormula()).map((i) =>
        bitsToString(indexToBits(i, 4)),
      ),
    ).toContain("0000");
  });

  it("same seed gives the same formula", () => {
    expect(randomKSat(10, 3, 20, mulberry32(3))).toEqual(
      randomKSat(10, 3, 20, mulberry32(3)),
    );
  });
});

describe("incremental evaluator", () => {
  it("agrees with direct evaluation after random flips", () => {
    const rng = mulberry32(11);
    const f = randomKSat(12, 3, 50, rng);
    const ev = new Evaluator(f);
    for (let i = 0; i < 2000; i++) {
      ev.flip(rng.int(12));
      expect(ev.isSat()).toBe(satisfies(f, ev.alpha));
      expect(ev.falseClauses()).toEqual(falsifiedClauses(f, ev.alpha));
      expect(ev.firstFalse()).toBe(falsifiedClauses(f, ev.alpha)[0] ?? -1);
    }
  });
});

describe("parser", () => {
  it("reads the short form", () => {
    const r = parseFormula("-2 3 4; 2 -3 -4");
    expect(r).toEqual({
      ok: true,
      formula: {
        n: 4,
        clauses: [
          [-2, 3, 4],
          [2, -3, -4],
        ],
      },
    });
  });

  it("reads DIMACS with comments and clauses across lines", () => {
    const r = parseFormula("c test\np cnf 5 2\n1 -2\n 3 0 -5 4 0\n");
    expect(r).toEqual({
      ok: true,
      formula: {
        n: 5,
        clauses: [
          [1, -2, 3],
          [-5, 4],
        ],
      },
    });
  });

  it("rejects junk", () => {
    expect(parseFormula("1 x 3").ok).toBe(false);
    expect(parseFormula("").ok).toBe(false);
    expect(parseFormula("p cnf 3 1\n0").ok).toBe(false);
  });
});
