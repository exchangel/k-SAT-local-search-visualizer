import { codeWords, hammingBound } from "../../../algorithms/coveringCode";
import { bitsToString, popcount } from "../../../core/assignment";
import { treeSize } from "../../../core/hamming";
import { t } from "../../../i18n";
import { fmtInt, fmtNum, h } from "../../components/dom";
import type { ViewCtx } from "./types";

/** covering code: blocks, size vs. hamming bound, coverage check and the list of code words. */
export function renderCode(el: HTMLElement, ctx: ViewCtx): void {
  const { session, index, entry } = ctx;
  const plan = session.plan;
  if (!plan) return;
  const n = session.formula.n;
  const k = session.k;
  const words = [...codeWords(plan)].map(bitsToString);
  const idx = words.map((w) => parseInt(w, 2));
  let uncovered = 0;
  for (let x = 0; x < 2 ** n; x++)
    if (!idx.some((c) => popcount(c ^ x) <= plan.p)) uncovered++;
  const used = session.starts.filter((st) => st.first <= index).length;
  const cur = entry?.s.start ?? -1;

  const table = h(
    "div",
    { class: "table-wrap" },
    h(
      "table",
      { class: "data-table" },
      h(
        "thead",
        {},
        h(
          "tr",
          {},
          [t("code.block"), t("code.len"), "R", "|C₀|", t("code.bound")].map(
            (c) => h("th", {}, c),
          ),
        ),
      ),
      h(
        "tbody",
        {},
        plan.blocks.map((b, i) =>
          h(
            "tr",
            {},
            h("td", {}, String(i + 1)),
            h("td", {}, String(b.len)),
            h("td", {}, String(b.R)),
            h("td", {}, fmtInt(b.code.length)),
            h("td", {}, fmtInt(hammingBound(b.len, b.R))),
          ),
        ),
      ),
    ),
  );
  const effBase = (plan.size * treeSize(k, plan.p)) ** (1 / n);
  const facts = h(
    "dl",
    { class: "facts" },
    h(
      "div",
      {},
      h("dt", {}, "|C|"),
      h(
        "dd",
        {},
        `${plan.blocks.map((b) => b.code.length).join(" · ")} = ${fmtInt(plan.size)}`,
      ),
    ),
    h(
      "div",
      {},
      h("dt", {}, t("code.hammingTotal")),
      h("dd", {}, fmtInt(hammingBound(n, plan.p))),
    ),
    h(
      "div",
      {},
      h("dt", {}, "p"),
      h("dd", {}, `${plan.blocks.map((b) => b.R).join(" + ")} = ${plan.p}`),
    ),
    h(
      "div",
      { "data-tip": t("code.cost.tip") },
      h("dt", {}, t("code.cost")),
      h(
        "dd",
        {},
        `${fmtInt(plan.size)} · ${fmtInt(treeSize(k, plan.p))} = ${fmtInt(plan.size * treeSize(k, plan.p))} ≈ ${fmtNum(effBase, 3)}ⁿ`,
      ),
    ),
    h(
      "div",
      {},
      h("dt", {}, t("code.check")),
      h(
        "dd",
        { class: uncovered === 0 ? "ok" : "bad" },
        uncovered === 0
          ? t("code.check.ok", { p: plan.p })
          : t("code.check.bad", { u: uncovered }),
      ),
    ),
  );
  const list = h(
    "div",
    { class: "code-words" },
    words.slice(0, 256).map((w, i) =>
      h(
        "span",
        {
          class: `chip mono${i === cur ? " current" : i < used ? " used" : ""}`,
        },
        w,
      ),
    ),
    words.length > 256
      ? h("span", { class: "chip more" }, `+${words.length - 256}`)
      : null,
  );
  el.replaceChildren(
    h("div", { class: "view-head" }, h("h3", {}, t("code.title"))),
    h(
      "p",
      { class: "view-meta" },
      t("code.meta", {
        n0: settingsN0(ctx),
        R: ctx.settings.params["ls-code"].R,
      }),
    ),
    h("div", { class: "code-grid" }, table, facts),
    h("h4", {}, t("code.words", { used, total: words.length })),
    list,
  );
}

const settingsN0 = (ctx: ViewCtx) => ctx.settings.params["ls-code"].n0;
