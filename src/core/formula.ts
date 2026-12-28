/** a literal is +v (x_v) or -v (¬x_v), with variables numbered 1..n as in the book. */
export type Literal = number;
export type Clause = Literal[];

export interface Formula {
  n: number;
  clauses: Clause[];
}

export const varOf = (l: Literal): number => Math.abs(l);

/** assignments are arrays of 0/1 where index i holds x_{i+1}. */
export function literalTrue(l: Literal, alpha: ArrayLike<number>): boolean {
  return l > 0 ? alpha[l - 1] === 1 : alpha[-l - 1] === 0;
}

export function clauseTrue(c: Clause, alpha: ArrayLike<number>): boolean {
  for (const l of c) if (literalTrue(l, alpha)) return true;
  return false;
}

export function satisfies(f: Formula, alpha: ArrayLike<number>): boolean {
  for (const c of f.clauses) if (!clauseTrue(c, alpha)) return false;
  return true;
}

export function falsifiedClauses(
  f: Formula,
  alpha: ArrayLike<number>,
): number[] {
  const out: number[] = [];
  f.clauses.forEach((c, i) => {
    if (!clauseTrue(c, alpha)) out.push(i);
  });
  return out;
}

export function maxWidth(f: Formula): number {
  let k = 0;
  for (const c of f.clauses) k = Math.max(k, c.length);
  return k;
}
