import { t } from "../../../i18n";
import { fmtInt, h } from "../../components/dom";
import type { ViewCtx } from "./types";

/** all 2ⁿ assignments as a grid; tested ones are greyed out, solutions are marked. */
export function renderNaiveGrid(el: HTMLElement, ctx: ViewCtx): void {
  const { session, index } = ctx;
  const n = session.formula.n;
  const total = 2 ** n;
  const tested = new Map<number, number>();
  let current = -1;
  for (let i = 0; i <= index && i < session.trace.length; i++) {
    const ev = session.trace[i].ev;
    if (ev.type === "evaluate") {
      const x = parseInt(ev.alpha, 2);
      tested.set(x, tested.size + 1);
      current = x;
    }
  }
  const sol = new Set(session.solutions);
  const labels = n <= 6;
  // a label needs about 7px per bit
  const room = Math.floor((el.clientWidth || 600) / (labels ? n * 7 + 12 : 16));
  const cols = Math.min(
    2 ** Math.ceil(n / 2),
    2 ** Math.floor(Math.log2(room)),
  );
  const grid = h("div", {
    class: `naive-grid${labels ? "" : " compact"}`,
    style: `--cols:${cols}`,
    role: "list",
  });
  for (let x = 0; x < total; x++) {
    const bits = x.toString(2).padStart(n, "0");
    const state = x === current ? "cur" : tested.has(x) ? "tested" : "open";
    grid.append(
      h(
        "div",
        {
          class: `cell ${state}${sol.has(x) ? " sol" : ""}`,
          role: "listitem",
          title: `${bits}${sol.has(x) ? " ✓" : ""}${tested.has(x) ? ` (#${tested.get(x)})` : ""}`,
        },
        labels ? bits : "",
        tested.has(x) && labels ? h("small", {}, String(tested.get(x))) : null,
      ),
    );
  }
  el.replaceChildren(
    h("div", { class: "view-head" }, h("h3", {}, t("naive.title"))),
    h(
      "p",
      { class: "view-meta" },
      t("naive.meta", {
        tested: fmtInt(tested.size),
        total: fmtInt(total),
        sols: session.solutions.length,
      }),
    ),
    grid,
    h(
      "div",
      { class: "mini-legend" },
      h("span", {}, h("i", { class: "lg-cell cur" }), t("naive.lg.current")),
      h("span", {}, h("i", { class: "lg-cell tested" }), t("naive.lg.tested")),
      h("span", {}, h("i", { class: "lg-cell open" }), t("naive.lg.open")),
      h("span", {}, h("i", { class: "lg-cell sol" }), t("naive.lg.sol")),
    ),
  );
}
