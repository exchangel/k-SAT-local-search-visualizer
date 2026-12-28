import type { LearnTab } from "./learning/session";

export type Page = LearnTab | "compare" | "more";

/** page -> part after the # in the address, so pages can be linked and "back" works. */
export const HASH: Record<Page, string> = {
  naive: "2n",
  "ls-fixed": "5.1",
  "ls-random": "5.2",
  "ls-code": "5.3",
  schoening: "5.4",
  theory: "theory",
  compare: "compare",
  more: "more",
};

/** the page for an address, or null if the # belongs to something else. */
export function pageOf(hash: string): Page | null {
  const id = hash.replace(/^#/, "");
  if (id === "") return "naive";
  return (Object.keys(HASH) as Page[]).find((p) => HASH[p] === id) ?? null;
}
