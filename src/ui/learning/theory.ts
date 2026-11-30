import {
  base52,
  base54,
  bestBase52,
  bestDelta,
  h as entropy,
} from "../../analysis/entropy";
import {
  binomialStart,
  hittingProbabilities,
  pointStart,
} from "../../analysis/markov";
import { hamming } from "../../core/assignment";
import { Evaluator } from "../../core/evaluator";
import { bitsAtDistance, plantedKSat, randomBits } from "../../core/generators";
import { mixSeed, mulberry32 } from "../../core/prng";
import { t } from "../../i18n";
import { barChart, lineChart } from "../components/chart";
import { button, segmented, slider } from "../components/controls";
import { fmtNum, h } from "../components/dom";

const state = {
  flip: { n: 20, k: 3, d: 5, trials: 4000, seed: 1 },
  delta: { k: 3 },
  restart: {
    n: 20,
    k: 3,
    Lf: 1 as 1 | 3,
    start: "binomial" as "binomial" | "point",
    d: 4,
  },
};

const RATIO: Record<number, number> = {
  3: 4.26,
  4: 9.93,
  5: 21.12,
  6: 43.4,
  7: 87.8,
  8: 176.5,
};

/** The four extra panels of the learning mode. */
export function renderTheory(root: HTMLElement): void {
  const panels = [flipPanel(), deltaPanel(), restartPanel(), kTablePanel()];
  root.replaceChildren(h("div", { class: "theory-grid" }, panels));
}

function panel(
  title: string,
  intro: string,
  controls: HTMLElement[],
  body: HTMLElement,
): HTMLElement {
  return h(
    "section",
    { class: "panel theory-panel" },
    h("h2", {}, title),
    h("p", { class: "panel-intro" }, intro),
    h("div", { class: "ctl-bar" }, controls),
    body,
  );
}

function chartWidth(): number {
  return Math.min(
    640,
    Math.max(
      320,
      window.innerWidth < 1100
        ? window.innerWidth - 80
        : (window.innerWidth - 120) / 2,
    ),
  );
}

/** Blind flip vs. clause flip: how often does one flip reduce the distance to α₀? */
function flipPanel(): HTMLElement {
  const st = state.flip;
  const body = h("div");
  const run = () => {
    const n = st.n;
    const k = st.k;
    const rng = mulberry32(mixSeed(st.seed, n, k, st.d));
    const a0 = randomBits(n, rng);
    const f = plantedKSat(n, k, Math.round(RATIO[k] * n), a0, rng);
    const ev = new Evaluator(f);
    let blindDown = 0;
    let clauseDown = 0;
    let clauseTrials = 0;
    for (let i = 0; i < st.trials; i++) {
      const a = bitsAtDistance(a0, st.d, rng);
      // Blind: any variable, uniformly.
      const v = rng.int(n);
      if (a[v] !== a0[v]) blindDown++;
      // Clause flip: a random literal of a random falsified clause.
      ev.setAlpha(a);
      if (ev.isSat()) continue;
      const c = ev.clauses[ev.randomFalse(rng)];
      const w = Math.abs(c[rng.int(c.length)]) - 1;
      a[w] ^= 1;
      if (hamming(a, a0) < st.d) clauseDown++;
      clauseTrials++;
    }
    const exactBlind = st.d / n;
    const pb = blindDown / st.trials;
    const pc = clauseTrials ? clauseDown / clauseTrials : NaN;
    const bar = (
      label: string,
      p: number,
      ref: number,
      refLabel: string,
      cls: string,
    ) =>
      h(
        "div",
        { class: "pbar" },
        h("div", { class: "pbar-label" }, label),
        h(
          "div",
          {
            class: "pbar-track",
            role: "img",
            "aria-label": `${label}: ${fmtNum(p, 3)}`,
          },
          h("div", {
            class: `pbar-fill ${cls}`,
            style: `width:${Math.min(100, p * 100)}%`,
          }),
          h(
            "div",
            { class: "pbar-ref", style: `left:${ref * 100}%` },
            h("span", {}, refLabel),
          ),
        ),
        h("div", { class: "pbar-value" }, Number.isNaN(p) ? "–" : fmtNum(p, 3)),
      );
    body.replaceChildren(
      bar(
        t("th.flip.blind"),
        pb,
        exactBlind,
        `d/n = ${fmtNum(exactBlind, 3)}`,
        "fill-blind",
      ),
      bar(
        t("th.flip.clause"),
        pc,
        1 / k,
        `1/k = ${fmtNum(1 / k, 3)}`,
        "fill-clause",
      ),
      h(
        "p",
        { class: "view-meta" },
        t("th.flip.meta", {
          trials: st.trials,
          used: clauseTrials,
          m: f.clauses.length,
        }),
      ),
      h("p", { class: "takeaway" }, t("th.flip.takeaway", { k, n })),
    );
  };
  run();
  const re = () => run();
  return panel(
    t("th.flip.title"),
    t("th.flip.intro"),
    [
      slider({
        label: "n",
        min: 6,
        max: 60,
        value: st.n,
        tip: t("th.flip.n.tip"),
        onInput: (v) => ((st.n = v), (st.d = Math.min(st.d, v)), re()),
      }),
      segmented({
        label: "k",
        value: String(st.k) as "3",
        compact: true,
        options: ["3", "4", "5"].map((x) => ({ value: x as "3", label: x })),
        onChange: (v) => ((st.k = Number(v)), re()),
      }),
      slider({
        label: "d",
        min: 1,
        max: 30,
        value: st.d,
        tip: t("th.flip.d.tip"),
        onInput: (v) => ((st.d = Math.min(v, st.n)), re()),
      }),
      button(t("th.flip.again"), () => ((st.seed += 1), re()), {
        kind: "ghost",
      }),
    ],
    body,
  );
}

/** δ curves: ball size 2^{h(δ)}, localsearch cost k^δ and the 5.2 base. */
function deltaPanel(): HTMLElement {
  const st = state.delta;
  const body = h("div");
  const draw = () => {
    const k = st.k;
    const xs = Array.from({ length: 99 }, (_, i) => 0.005 + (i * 0.495) / 98);
    const series = [
      {
        id: "h",
        label: "2^h(δ)",
        color: "var(--series-1)",
        points: xs.map((x) => ({ x, y: 2 ** entropy(x) })),
      },
      {
        id: "k",
        label: `${k}^δ`,
        color: "var(--series-2)",
        points: xs.map((x) => ({ x, y: k ** x })),
      },
      {
        id: "b",
        label: `2^(1−h(δ)) · ${k}^δ`,
        color: "var(--series-3)",
        points: xs.map((x) => ({ x, y: base52(k, x) })),
      },
    ];
    const dm = bestDelta(k);
    const yMax = Math.max(2.05, k ** 0.5 + 0.05);
    body.replaceChildren(
      lineChart({
        width: chartWidth(),
        height: 280,
        x: { min: 0, max: 0.5, label: "δ", format: (v) => v.toFixed(2) },
        y: {
          min: 1,
          max: yMax,
          label: t("th.delta.y"),
          format: (v) => v.toFixed(2),
        },
        series,
        vlines: [{ x: dm, label: `δ = 1/(k+1) = ${fmtNum(dm, 3)}` }],
        marks: [
          {
            x: dm,
            y: bestBase52(k),
            label: `${fmtNum(bestBase52(k), 3)} = 2k/(k+1)`,
          },
        ],
        ariaLabel: t("th.delta.title"),
        hoverXs: xs,
        tooltip: (x) => ({
          title: `δ = ${x.toFixed(3)}  (p = ${x.toFixed(3)}·n)`,
          rows: series.map((sr) => ({
            color: sr.color,
            label: sr.label,
            value: fmtNum(sr.points.find((p) => p.x === x)!.y, 4),
          })),
        }),
      }),
      h(
        "p",
        { class: "takeaway" },
        t("th.delta.takeaway", {
          k,
          d: fmtNum(dm, 3),
          b: fmtNum(bestBase52(k), 3),
        }),
      ),
    );
  };
  draw();
  return panel(
    t("th.delta.title"),
    t("th.delta.intro"),
    [
      segmented({
        label: "k",
        value: String(st.k) as "3",
        compact: true,
        options: ["3", "4", "5", "6"].map((x) => ({
          value: x as "3",
          label: x,
        })),
        onChange: (v) => ((st.k = Number(v)), draw()),
      }),
    ],
    body,
  );
}

/** Restart curve (p. 106): P(chain first reaches 0 after exactly s flips). */
function restartPanel(): HTMLElement {
  const st = state.restart;
  const body = h("div");
  const dSlider = h("div");
  const draw = () => {
    const { n, k } = st;
    const L = st.Lf * n;
    const start =
      st.start === "binomial"
        ? binomialStart(n)
        : pointStart(Math.min(st.d, n));
    const steps = Math.max(n, 3 * n);
    const hit = hittingProbabilities(k, start, steps);
    const q = hit.slice(0, L).reduce((a, b) => a + b, 0);
    const qAll = hit.reduce((a, b) => a + b, 0);
    body.replaceChildren(
      barChart({
        width: chartWidth(),
        height: 240,
        bars: hit.map((y, i) => ({ x: i, y, highlight: i < L })),
        x: { min: 0, max: steps, label: t("markov.curve.x") },
        y: {
          min: 0,
          max: Math.max(...hit) * 1.1 || 1,
          label: t("markov.curve.y"),
          format: (v) => fmtNum(v, 2),
        },
        color: "var(--series-1)",
        ariaLabel: t("th.restart.title"),
        tooltip: (b) => t("markov.curve.tip", { s: b.x, p: fmtNum(b.y, 4) }),
      }),
      h(
        "p",
        { class: "view-meta" },
        t("th.restart.meta", {
          L,
          q: fmtNum(q, 3),
          steps,
          qAll: fmtNum(qAll, 3),
        }),
      ),
      h(
        "p",
        { class: "takeaway" },
        st.start === "binomial"
          ? t("th.restart.takeaway.bin", {
              ratio: fmtNum(q / (k / (2 * (k - 1))) ** n, 3),
              b: fmtNum(k / (2 * (k - 1)), 3),
            })
          : t("th.restart.takeaway.point"),
      ),
    );
    dSlider.replaceChildren(
      st.start === "point"
        ? slider({
            label: "d",
            min: 0,
            max: n,
            value: Math.min(st.d, n),
            tip: t("param.d.tip"),
            onInput: (v) => ((st.d = v), draw()),
          })
        : h("span"),
    );
  };
  const controls = [
    slider({
      label: "n",
      min: 4,
      max: 60,
      value: st.n,
      onInput: (v) => ((st.n = v), draw()),
    }),
    segmented({
      label: "k",
      value: String(st.k) as "3",
      compact: true,
      options: ["3", "4", "5"].map((x) => ({ value: x as "3", label: x })),
      onChange: (v) => ((st.k = Number(v)), draw()),
    }),
    segmented({
      label: "L",
      value: String(st.Lf) as "1" | "3",
      compact: true,
      options: [
        { value: "1" as const, label: "n" },
        { value: "3" as const, label: "3n" },
      ],
      onChange: (v) => ((st.Lf = v === "3" ? 3 : 1), draw()),
    }),
    segmented({
      label: t("th.restart.start"),
      value: st.start,
      compact: true,
      options: [
        {
          value: "binomial",
          label: t("th.restart.binomial"),
          tip: t("th.restart.binomial.tip"),
        },
        {
          value: "point",
          label: t("th.restart.point"),
          tip: t("th.restart.point.tip"),
        },
      ],
      onChange: (v) => ((st.start = v), draw()),
    }),
    dSlider,
  ];
  draw();
  return panel(t("th.restart.title"), t("th.restart.intro"), controls, body);
}

/** k table: bases of 5.2 and 5.4 for k = 3 … 8. */
function kTablePanel(): HTMLElement {
  const rows = [3, 4, 5, 6, 7, 8].map((k) => {
    const a52 = bestBase52(k);
    const a54 = base54(k);
    return h(
      "tr",
      {},
      h("td", {}, String(k)),
      h("td", {}, fmtNum(a52, 3)),
      h("td", {}, fmtNum(Math.log2(a52), 3)),
      h("td", {}, fmtNum(a54, 3)),
      h("td", {}, fmtNum(Math.log2(a54), 3)),
    );
  });
  const table = h(
    "table",
    { class: "data-table ktable" },
    h(
      "thead",
      {},
      h(
        "tr",
        {},
        [
          "k",
          "5.2: a = 2k/(k+1)",
          "b = log₂ a",
          "5.4: a = 2(1 − 1/k)",
          "b",
        ].map((c) => h("th", {}, c)),
      ),
    ),
    h("tbody", {}, rows),
  );
  return panel(
    t("th.k.title"),
    t("th.k.intro"),
    [],
    h("div", {}, table, h("p", { class: "takeaway" }, t("th.k.takeaway"))),
  );
}
