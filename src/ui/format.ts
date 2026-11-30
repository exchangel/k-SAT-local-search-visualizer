import type { Clause, Literal } from "../core/formula";
import { sub } from "./components/dom";

export const litText = (l: Literal): string =>
  `${l < 0 ? "¬" : ""}x${sub(Math.abs(l))}`;
export const clauseText = (c: Clause): string =>
  `(${c.map(litText).join(" ∨ ")})`;
export const varText = (v: number): string => `x${sub(v)}`;

export function hammingStr(a: string, b: string): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}
