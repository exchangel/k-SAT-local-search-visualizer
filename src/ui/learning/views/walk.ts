import { t } from "../../../i18n";
import { h, s, sub } from "../../components/dom";
import { hammingStr } from "../../format";
import type { ViewCtx } from "./types";

interface WalkPoint {
  step: number;
  alpha: string;
  d: number | null;
  j: number | null;
  run: number;
  flipVar: number;
  good: boolean | null;
}

const WINDOW = 72;

/** α after every step as a bit raster, with d(α, α₀) and the chain state j below it. */
export function renderWalk(el: HTMLElement, ctx: ViewCtx): void {
  const { session, index } = ctx;
  const n = session.formula.n;
  const a0 = session.alpha0;
  const pts: WalkPoint[] = [];
  const restarts: number[] = [];
  for (let i = 0; i <= index && i < session.trace.length; i++) {
    const { ev, s: snap } = session.trace[i];
    if (ev.type === "evaluate") {
      pts.push({
        step: snap.step,
        alpha: ev.alpha,
        d: a0 ? hammingStr(ev.alpha, a0) : null,
        j: snap.j,
        run: snap.start,
        flipVar: 0,
        good: null,
      });
    } else if (ev.type === "flip" && pts.length) {
      pts[pts.length - 1].flipVar = ev.v;
      pts[pts.length - 1].good = ev.good;
    } else if (ev.type === "restart") restarts.push(pts.length);
  }
  const head = h("div", { class: "view-head" }, h("h3", {}, t("walk.title")));
  if (pts.length === 0) {
    el.replaceChildren(head, h("p", { class: "empty" }, t("walk.empty")));
    return;
  }
  const first = Math.max(0, pts.length - WINDOW);
  const shown = pts.slice(first);
  const cell = Math.max(
    8,
    Math.min(
      18,
      Math.floor(
        Math.max(360, el.clientWidth - 90) / Math.max(shown.length, 24),
      ),
    ),
  );
  const left = 40;
  const rasterH = n * cell;
  const chartTop = rasterH + 26;
  const chartH = 120;
  const yMax = Math.max(n, ...shown.map((p) => p.j ?? 0), 1);
  const W = left + Math.max(shown.length, 24) * cell + 16;
  const H = chartTop + chartH + 34;
  const X = (i: number) => left + i * cell + cell / 2;
  const Y = (v: number) => chartTop + chartH - (v / yMax) * chartH;

  const svg = s("svg", {
    class: "walk",
    width: W,
    height: H,
    viewBox: `0 0 ${W} ${H}`,
    role: "img",
    "aria-label": t("walk.aria"),
  });
  for (let v = 0; v < n; v++)
    svg.append(
      s(
        "text",
        {
          class: "tick",
          x: left - 6,
          y: v * cell + cell / 2 + 4,
          "text-anchor": "end",
        },
        `x${sub(v + 1)}`,
      ),
    );
  shown.forEach((p, i) => {
    for (let v = 0; v < n; v++) {
      const bit = p.alpha[v];
      const wrong = a0 !== null && a0[v] !== bit;
      svg.append(
        s("rect", {
          class: `wcell bit-${bit}${wrong ? " wrong" : ""}${p.flipVar === v + 1 ? " flipcell" : ""}`,
          x: left + i * cell + 0.5,
          y: v * cell + 0.5,
          width: cell - 1,
          height: cell - 1,
          rx: 2,
        }),
      );
    }
  });
  // Restart markers span raster and chart.
  for (const r of restarts) {
    if (r < first) continue;
    const x = left + (r - first) * cell;
    svg.append(
      s("line", {
        class: "restart-line",
        x1: x,
        x2: x,
        y1: -2,
        y2: chartTop + chartH,
      }),
    );
  }
  for (const v of niceInts(yMax)) {
    svg.append(
      s("line", {
        class: "grid-line",
        x1: left,
        x2: W - 16,
        y1: Y(v),
        y2: Y(v),
      }),
      s(
        "text",
        { class: "tick", x: left - 6, y: Y(v) + 4, "text-anchor": "end" },
        String(v),
      ),
    );
  }
  const segs = (key: "d" | "j") => {
    // One polyline per run so the line breaks at restarts.
    const out: SVGElement[] = [];
    let cur: string[] = [];
    let run = -1;
    shown.forEach((p, i) => {
      const v = p[key];
      if (v === null) return;
      if (p.run !== run && cur.length) {
        out.push(
          s("polyline", { points: cur.join(" "), class: `wline wline-${key}` }),
        );
        cur = [];
      }
      run = p.run;
      cur.push(`${X(i)},${Y(v)}`);
    });
    if (cur.length)
      out.push(
        s("polyline", { points: cur.join(" "), class: `wline wline-${key}` }),
      );
    return out;
  };
  if (shown[0].d !== null) svg.append(...segs("d"));
  // j on top: where the chain and the real distance agree, the dashed line stays visible.
  if (shown[0].j !== null) svg.append(...segs("j"));
  const last = shown[shown.length - 1];
  if (last.d !== null)
    svg.append(
      s("circle", {
        class: "wdot wdot-d",
        cx: X(shown.length - 1),
        cy: Y(last.d),
        r: 4.5,
      }),
    );
  if (last.j !== null)
    svg.append(
      s("circle", {
        class: "wdot wdot-j",
        cx: X(shown.length - 1),
        cy: Y(last.j),
        r: 4.5,
      }),
    );
  svg.append(
    s(
      "text",
      { class: "axis-title", x: left, y: H - 6 },
      first > 0
        ? t("walk.axisWindow", { from: first + 1, to: pts.length })
        : t("walk.axis"),
    ),
  );

  el.replaceChildren(
    head,
    h(
      "p",
      { class: "view-meta" },
      a0 ? t("walk.meta", { a0 }) : t("walk.metaNoTarget"),
    ),
    h("div", { class: "walk-scroll" }, svg),
    h(
      "div",
      { class: "mini-legend" },
      h("span", {}, h("i", { class: "lg-cell bit1" }), t("walk.lg.one")),
      a0
        ? h("span", {}, h("i", { class: "lg-cell wrong" }), t("walk.lg.wrong"))
        : null,
      h("span", {}, h("i", { class: "lg-cell flipcell" }), t("walk.lg.flip")),
      a0
        ? h(
            "span",
            {},
            h("i", { class: "key", style: "--c:var(--series-1)" }),
            t("walk.lg.d"),
          )
        : null,
      a0
        ? h(
            "span",
            {},
            h("i", { class: "key key-dashed", style: "--c:var(--series-2)" }),
            t("walk.lg.j"),
          )
        : null,
      h("span", {}, h("i", { class: "lg-restart" }), t("walk.lg.restart")),
    ),
  );
}

function niceInts(max: number): number[] {
  const step = max <= 6 ? 1 : max <= 12 ? 2 : max <= 30 ? 5 : 10;
  const out: number[] = [];
  for (let v = 0; v <= max; v += step) out.push(v);
  return out;
}
