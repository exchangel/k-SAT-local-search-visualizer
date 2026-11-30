import type { Formula } from "./formula";
import type { Rng } from "./prng";

/**
 * Incremental evaluator: each clause keeps the number of its true literals and each variable
 * the list of its occurrences, so a flip costs O(occurrences) and "is α a solution?" is O(1).
 * This is the polynomial factor that O* hides.
 */
export class Evaluator {
  readonly n: number;
  readonly m: number;
  readonly clauses: Int32Array[];
  readonly alpha: Uint8Array;
  private readonly occStart: Int32Array;
  private readonly occClause: Int32Array;
  private readonly occPositive: Uint8Array;
  private readonly trueCount: Int32Array;
  private readonly falseList: Int32Array;
  private readonly falsePos: Int32Array;
  private numFalse = 0;

  constructor(f: Formula) {
    this.n = f.n;
    this.m = f.clauses.length;
    this.clauses = f.clauses.map((c) => Int32Array.from(c));
    this.alpha = new Uint8Array(f.n);

    const count = new Int32Array(f.n + 1);
    for (const c of f.clauses) for (const l of c) count[Math.abs(l) - 1]++;
    this.occStart = new Int32Array(f.n + 1);
    for (let v = 0; v < f.n; v++)
      this.occStart[v + 1] = this.occStart[v] + count[v];
    const total = this.occStart[f.n];
    this.occClause = new Int32Array(total);
    this.occPositive = new Uint8Array(total);
    const fill = this.occStart.slice(0, f.n);
    f.clauses.forEach((c, ci) => {
      for (const l of c) {
        const v = Math.abs(l) - 1;
        this.occClause[fill[v]] = ci;
        this.occPositive[fill[v]] = l > 0 ? 1 : 0;
        fill[v]++;
      }
    });

    this.trueCount = new Int32Array(this.m);
    this.falseList = new Int32Array(this.m);
    this.falsePos = new Int32Array(this.m).fill(-1);
    this.recount();
  }

  setAlpha(bits: ArrayLike<number>): void {
    for (let i = 0; i < this.n; i++) this.alpha[i] = bits[i] ? 1 : 0;
    this.recount();
  }

  private recount(): void {
    this.numFalse = 0;
    this.falsePos.fill(-1);
    const alpha = this.alpha;
    for (let ci = 0; ci < this.m; ci++) {
      const c = this.clauses[ci];
      let t = 0;
      for (let i = 0; i < c.length; i++) {
        const l = c[i];
        if (l > 0 ? alpha[l - 1] === 1 : alpha[-l - 1] === 0) t++;
      }
      this.trueCount[ci] = t;
      if (t === 0) this.addFalse(ci);
    }
  }

  private addFalse(ci: number): void {
    this.falsePos[ci] = this.numFalse;
    this.falseList[this.numFalse++] = ci;
  }

  private removeFalse(ci: number): void {
    const pos = this.falsePos[ci];
    const last = this.falseList[--this.numFalse];
    this.falseList[pos] = last;
    this.falsePos[last] = pos;
    this.falsePos[ci] = -1;
  }

  /** Flips x_{v+1} (v is 0-based). */
  flip(v: number): void {
    const wasOne = this.alpha[v] === 1;
    this.alpha[v] = wasOne ? 0 : 1;
    for (let o = this.occStart[v]; o < this.occStart[v + 1]; o++) {
      const ci = this.occClause[o];
      const wasTrue = (this.occPositive[o] === 1) === wasOne;
      if (wasTrue) {
        if (--this.trueCount[ci] === 0) this.addFalse(ci);
      } else if (this.trueCount[ci]++ === 0) this.removeFalse(ci);
    }
  }

  isSat(): boolean {
    return this.numFalse === 0;
  }

  falseCount(): number {
    return this.numFalse;
  }

  falseClauses(): number[] {
    return Array.from(this.falseList.subarray(0, this.numFalse)).sort(
      (a, b) => a - b,
    );
  }

  /** The falsified clause with the smallest index (the book's "first" clause). */
  firstFalse(): number {
    let best = -1;
    for (let i = 0; i < this.numFalse; i++) {
      const ci = this.falseList[i];
      if (best < 0 || ci < best) best = ci;
    }
    return best;
  }

  randomFalse(rng: Rng): number {
    return this.numFalse === 0 ? -1 : this.falseList[rng.int(this.numFalse)];
  }

  /** Falsified clause with the fewest flippable literals (ties: smallest index). */
  shortestFalse(frozen: Uint8Array | null): number {
    let best = -1;
    let bestLen = Infinity;
    for (let i = 0; i < this.numFalse; i++) {
      const ci = this.falseList[i];
      let len = 0;
      for (const l of this.clauses[ci])
        if (!frozen || !frozen[Math.abs(l) - 1]) len++;
      if (len < bestLen || (len === bestLen && ci < best)) {
        best = ci;
        bestLen = len;
      }
    }
    return best;
  }
}
