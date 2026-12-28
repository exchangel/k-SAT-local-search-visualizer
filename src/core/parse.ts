import type { Clause, Formula } from "./formula";

export type ParseResult =
  | { ok: true; formula: Formula }
  | {
      ok: false;
      error: "empty" | "token" | "emptyClause" | "header" | "tooManyVars";
      detail?: string;
    };

/**
 * accepts DIMACS CNF ("p cnf n m", clauses ending in 0) or the short form "-2 3 4; 2 -3 -4".
 * in the short form, clauses are separated by ";" or line breaks and a trailing 0 is optional.
 */
export function parseFormula(text: string, maxVars = 64): ParseResult {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l !== "" && !l.startsWith("c") && !l.startsWith("%"));
  if (lines.length === 0) return { ok: false, error: "empty" };

  let declaredN = 0;
  const header = lines.find((l) => l.startsWith("p"));
  const isDimacs = header !== undefined;
  if (header) {
    const m = /^p\s+cnf\s+(\d+)\s+(\d+)\s*$/.exec(header);
    if (!m) return { ok: false, error: "header", detail: header };
    declaredN = Number(m[1]);
  }

  const body = lines
    .filter((l) => !l.startsWith("p"))
    .join(isDimacs ? " " : ";");
  const clauses: Clause[] = [];
  const pushClause = (c: Clause) => {
    clauses.push(c);
  };

  if (isDimacs) {
    let cur: Clause = [];
    for (const tok of body.split(/[\s;]+/).filter(Boolean)) {
      if (!/^-?\d+$/.test(tok))
        return { ok: false, error: "token", detail: tok };
      const v = Number(tok);
      if (v === 0) {
        if (cur.length === 0) return { ok: false, error: "emptyClause" };
        pushClause(cur);
        cur = [];
      } else cur.push(v);
    }
    if (cur.length > 0) pushClause(cur);
  } else {
    for (const part of body.split(";")) {
      const toks = part.split(/[\s,]+/).filter(Boolean);
      if (toks.length === 0) continue;
      const c: Clause = [];
      for (const tok of toks) {
        if (!/^-?\d+$/.test(tok))
          return { ok: false, error: "token", detail: tok };
        const v = Number(tok);
        if (v !== 0) c.push(v);
      }
      if (c.length === 0) return { ok: false, error: "emptyClause" };
      pushClause(c);
    }
  }
  if (clauses.length === 0) return { ok: false, error: "empty" };

  let maxVar = 0;
  for (const c of clauses)
    for (const l of c) maxVar = Math.max(maxVar, Math.abs(l));
  const n = Math.max(declaredN, maxVar);
  if (n > maxVars)
    return { ok: false, error: "tooManyVars", detail: String(n) };
  return { ok: true, formula: { n, clauses } };
}

export function formulaToShortText(f: Formula): string {
  return f.clauses.map((c) => c.join(" ")).join("; ");
}

export function formulaToDimacs(f: Formula): string {
  return [
    `p cnf ${f.n} ${f.clauses.length}`,
    ...f.clauses.map((c) => `${c.join(" ")} 0`),
  ].join("\n");
}
