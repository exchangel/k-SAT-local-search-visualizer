import { t } from "../../../i18n";
import { h, sub } from "../../components/dom";
import { clauseText, hammingStr } from "../../format";
import { nearestSolutionDistance } from "../../../core/solutions";
import type { ViewCtx } from "./types";

/** The assignment strip: α and α₀ as bit tiles, with the picked clause and the last flip marked. */
export function renderStrip(el: HTMLElement, ctx: ViewCtx): void {
  const { session, entry } = ctx;
  const n = session.formula.n;
  const alpha = entry?.s.alpha ?? session.starts[0]?.alpha ?? "0".repeat(n);
  const a0 = session.alpha0;
  const ev = entry?.ev;
  const flipped = ev?.type === "flip" ? ev.v : 0;
  const animate = flipped > 0 && ctx.index === ctx.prevIndex + 1;
  const clauseIdx = entry?.s.clause ?? -1;
  const clause = clauseIdx >= 0 ? session.formula.clauses[clauseIdx] : null;
  const inClause = new Set(clause?.map((l) => Math.abs(l)) ?? []);

  const rowLabel = (txt: string, tip: string) =>
    h("div", { class: "strip-rowlabel", "data-tip": tip }, txt);
  const head = h("div", { class: "strip-row strip-vars" }, rowLabel("", ""));
  const rowA = h(
    "div",
    { class: "strip-row" },
    rowLabel("α", t("strip.alpha.tip")),
  );
  const row0 = h(
    "div",
    { class: "strip-row" },
    rowLabel("α₀", t("strip.alpha0.tip")),
  );
  for (let i = 0; i < n; i++) {
    const v = i + 1;
    head.append(
      h(
        "div",
        { class: `strip-var${inClause.has(v) ? " in-clause" : ""}` },
        `x${sub(v)}`,
      ),
    );
    const bit = alpha[i];
    const differs = a0 !== null && a0[i] !== bit;
    rowA.append(
      h(
        "div",
        {
          class: `tile bit-${bit}${v === flipped ? " just-flipped" : ""}${animate && v === flipped ? " flip-anim" : ""}${inClause.has(v) ? " in-clause" : ""}`,
          "aria-label": `x${v} = ${bit}`,
        },
        bit,
      ),
    );
    row0.append(
      h(
        "div",
        {
          class: `tile tile-target bit-${a0 ? a0[i] : "none"}${differs ? " differs" : ""}`,
        },
        a0 ? a0[i] : "·",
      ),
    );
  }

  const d = a0 ? hammingStr(alpha, a0) : null;
  const dStar = nearestSolutionDistance(parseInt(alpha, 2), session.solutions);
  const falseCount = session.formula.clauses.filter(
    (c) =>
      !c.some((l) => (l > 0 ? alpha[l - 1] === "1" : alpha[-l - 1] === "0")),
  ).length;
  const metric = (label: string, value: string, tip: string, cls = "") =>
    h(
      "div",
      { class: `metric ${cls}`, "data-tip": tip },
      h("span", { class: "metric-label" }, label),
      h("span", { class: "metric-value" }, value),
    );

  const metrics = h(
    "div",
    { class: "strip-metrics" },
    metric("d(α, α₀)", d === null ? "–" : String(d), t("strip.d.tip")),
    metric("d*(α)", dStar < 0 ? "–" : String(dStar), t("strip.dstar.tip")),
    entry?.s.j !== null && entry?.s.j !== undefined
      ? metric("j", String(entry.s.j), t("strip.j.tip"), "metric-j")
      : null,
    metric(
      "F(α)",
      falseCount === 0
        ? t("strip.sat")
        : t("strip.falseCount", { f: falseCount }),
      t("strip.f.tip"),
      falseCount === 0 ? "metric-good" : "metric-bad",
    ),
  );

  const clauseNote = clause
    ? h(
        "div",
        { class: "strip-clause" },
        h("span", { class: "swatch-pick" }),
        t("strip.clause", { c: clauseIdx + 1, clause: clauseText(clause) }),
      )
    : h(
        "div",
        { class: "strip-clause strip-clause-empty" },
        a0 ? t("strip.target", { a0 }) : t("strip.noTarget"),
      );

  el.replaceChildren(
    h("div", { class: "strip-grid", style: `--n:${n}` }, head, rowA, row0),
    metrics,
    clauseNote,
  );
}
