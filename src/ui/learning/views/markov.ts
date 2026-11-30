import { hittingProbabilities, pointStart } from "../../../analysis/markov";
import { t } from "../../../i18n";
import { barChart } from "../../components/chart";
import { fmtNum, h, s } from "../../components/dom";
import { hammingStr } from "../../format";
import type { ViewCtx } from "./types";

/** The book's Markov chain: states 0 … n + L, walker at j, real distance d marked below. */
export function renderMarkov(el: HTMLElement, ctx: ViewCtx): void {
  const { session, entry, settings } = ctx;
  const n = session.formula.n;
  const k = session.k;
  const L = settings.params.schoening.lengthFactor * n;
  const a0 = session.alpha0;
  const head = h("div", { class: "view-head" }, h("h3", {}, t("markov.title")));
  if (!a0) {
    el.replaceChildren(head, h("p", { class: "empty" }, t("markov.noTarget")));
    return;
  }
  const states = n + L;
  const j = entry?.s.j ?? null;
  const d = entry ? hammingStr(entry.s.alpha, a0) : null;
  const gap = 38;
  const W = 40 + states * gap + 40;
  const H = 128;
  const cy = 60;
  const X = (i: number) => 30 + i * gap;
  const svg = s("svg", {
    class: "markov",
    width: W,
    height: H,
    viewBox: `0 0 ${W} ${H}`,
    role: "img",
    "aria-label": t("markov.aria", { k }),
  });
  for (let i = 0; i < states; i++) {
    const x1 = X(i) + 12;
    const x2 = X(i + 1) - 12;
    if (i > 0)
      svg.append(
        s("path", {
          class: "mk-arc mk-up",
          d: `M${x1},${cy - 8} Q${(x1 + x2) / 2},${cy - 26} ${x2},${cy - 8}`,
        }),
      );
    svg.append(
      s("path", {
        class: "mk-arc mk-down",
        d: `M${x2},${cy + 8} Q${(x1 + x2) / 2},${cy + 26} ${x1},${cy + 8}`,
      }),
    );
  }
  svg.append(
    s(
      "text",
      {
        class: "mk-prob",
        x: (X(1) + X(2)) / 2,
        y: cy - 24,
        "text-anchor": "middle",
      },
      `${k - 1}/${k} →`,
    ),
    s(
      "text",
      {
        class: "mk-prob",
        x: (X(0) + X(1)) / 2,
        y: cy + 34,
        "text-anchor": "middle",
      },
      `← 1/${k}`,
    ),
  );
  for (let i = 0; i <= states; i++) {
    const g = s("g", {
      class: `mk-state${i === 0 ? " mk-zero" : ""}${i === j ? " mk-walker" : ""}`,
      transform: `translate(${X(i)},${cy})`,
    });
    g.append(
      s("circle", { r: 12 }),
      s("text", { y: 4, "text-anchor": "middle" }, String(i)),
    );
    svg.append(g);
  }
  if (d !== null)
    svg.append(
      s("path", { class: "mk-d", d: `M${X(d)},${cy + 18} l6,10 h-12 z` }),
      s(
        "text",
        { class: "mk-d-label", x: X(d), y: cy + 44, "text-anchor": "middle" },
        "d",
      ),
    );
  if (j !== null)
    svg.append(
      s(
        "text",
        { class: "mk-j-label", x: X(j), y: cy - 32, "text-anchor": "middle" },
        "j",
      ),
    );

  // Exact curve for the current run: P(chain first reaches 0 after s flips), s = 0 … L − 1.
  const runStart = [...session.trace.slice(0, ctx.index + 1)]
    .reverse()
    .find((e) => e.ev.type === "restart");
  const d0 = runStart ? hammingStr(runStart.s.alpha, a0) : null;
  let curve: HTMLElement | null = null;
  if (d0 !== null) {
    const hit = hittingProbabilities(k, pointStart(d0), Math.max(0, L - 1));
    const q = hit.reduce((a, b) => a + b, 0);
    const curStep = entry && runStart ? entry.s.step - runStart.s.step : -1;
    curve = h(
      "div",
      { class: "markov-curve" },
      h("h4", {}, t("markov.curve", { d0 })),
      h(
        "p",
        { class: "view-meta" },
        t("markov.curve.meta", { q: fmtNum(q, 3), L }),
      ),
      barChart({
        height: 170,
        width: 560,
        bars: hit.map((y, i) => ({ x: i, y, highlight: i === curStep })),
        x: { min: 0, max: hit.length - 1, label: t("markov.curve.x") },
        y: {
          min: 0,
          max: Math.max(...hit, 1e-9) * 1.1,
          label: t("markov.curve.y"),
          format: (v) => fmtNum(v, 2),
        },
        color: "var(--series-1)",
        ariaLabel: t("markov.curve", { d0 }),
        tooltip: (b) => t("markov.curve.tip", { s: b.x, p: fmtNum(b.y, 4) }),
      }),
    );
  }

  el.replaceChildren(
    head,
    h("p", { class: "view-meta" }, t("markov.meta", { k, km1: k - 1 })),
    h("div", { class: "markov-scroll" }, svg),
    h(
      "div",
      { class: "mini-legend" },
      h("span", {}, h("i", { class: "lg-node lg-current" }), t("markov.lg.j")),
      h("span", {}, h("i", { class: "lg-tri" }), t("markov.lg.d")),
    ),
    curve ?? "",
  );
}
