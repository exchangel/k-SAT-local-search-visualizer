import { h, s } from "./dom";

export interface Pt {
  x: number;
  y: number;
}

export interface Series {
  id: string;
  label: string;
  /** CSS color, usually a var(--series-i). */
  color: string;
  points: Pt[];
  dashed?: boolean;
  /** Shaded band (e.g. IQR) drawn behind the line. */
  band?: { x: number; lo: number; hi: number }[];
  /** Points drawn as hollow markers (e.g. aborted runs). */
  hollow?: Pt[];
  /** Hide from the legend (e.g. a theory curve that shares the legend entry of its algorithm). */
  noLegend?: boolean;
  /** Draw dots on every point. */
  dots?: boolean;
  /** Label at the line end. */
  endLabel?: boolean;
}

export interface Axis {
  min: number;
  max: number;
  label: string;
  log?: boolean;
  ticks?: number[];
  format?: (v: number) => string;
}

export interface ChartOpts {
  width?: number;
  height: number;
  x: Axis;
  y: Axis;
  series: Series[];
  /** Vertical marker lines (e.g. restarts, the minimum). */
  vlines?: { x: number; label?: string }[];
  /** Extra annotated points. */
  marks?: { x: number; y: number; label: string }[];
  /** Tooltip row formatter for hovering an x position. */
  tooltip?: (
    x: number,
  ) => {
    title: string;
    rows: { color: string; label: string; value: string; dashed?: boolean }[];
  } | null;
  /** Snap the crosshair to these x values. */
  hoverXs?: number[];
  ariaLabel: string;
  legend?: boolean;
}

const M = { top: 14, right: 18, bottom: 40, left: 74 };

function niceTicks(min: number, max: number, count = 5): number[] {
  const span = max - min || 1;
  const step0 = span / count;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= count) ??
    mag * 10;
  const out: number[] = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + 1e-9; v += step)
    out.push(Number(v.toPrecision(12)));
  return out;
}

export function logTicks(min: number, max: number): number[] {
  const out: number[] = [];
  const lo = Math.floor(Math.log10(min));
  const hi = Math.ceil(Math.log10(max));
  const every = Math.max(1, Math.ceil((hi - lo) / 7));
  for (let e = lo; e <= hi; e += every) out.push(10 ** e);
  return out;
}

/** A single-axis line chart with optional bands, crosshair and tooltip. Returns a figure element. */
export function lineChart(o: ChartOpts): HTMLElement {
  const W = o.width ?? 640;
  const H = o.height;
  const iw = W - M.left - M.right;
  const ih = H - M.top - M.bottom;
  const ylog = !!o.y.log;
  const yv = (v: number) => (ylog ? Math.log10(Math.max(v, 1e-300)) : v);
  const y0 = yv(o.y.min);
  const y1 = yv(o.y.max);
  const X = (x: number) =>
    M.left + ((x - o.x.min) / (o.x.max - o.x.min || 1)) * iw;
  const Y = (y: number) => M.top + ih - ((yv(y) - y0) / (y1 - y0 || 1)) * ih;
  const fx = o.x.format ?? ((v: number) => String(v));
  const fy = o.y.format ?? ((v: number) => String(v));

  const svg = s("svg", {
    viewBox: `0 0 ${W} ${H}`,
    class: "chart",
    role: "img",
    "aria-label": o.ariaLabel,
    preserveAspectRatio: "xMidYMid meet",
  });
  const grid = s("g", { class: "chart-grid" });
  const yt =
    o.y.ticks ??
    (ylog ? logTicks(o.y.min, o.y.max) : niceTicks(o.y.min, o.y.max));
  for (const v of yt) {
    if (v < o.y.min - 1e-12 || v > o.y.max + 1e-12) continue;
    grid.append(
      s("line", { x1: M.left, x2: M.left + iw, y1: Y(v), y2: Y(v) }),
      s(
        "text",
        { x: M.left - 8, y: Y(v) + 4, "text-anchor": "end", class: "tick" },
        fy(v),
      ),
    );
  }
  const xt = o.x.ticks ?? niceTicks(o.x.min, o.x.max, 8);
  for (const v of xt) {
    if (v < o.x.min - 1e-12 || v > o.x.max + 1e-12) continue;
    grid.append(
      s(
        "text",
        { x: X(v), y: M.top + ih + 18, "text-anchor": "middle", class: "tick" },
        fx(v),
      ),
    );
  }
  grid.append(
    s("line", {
      class: "axis",
      x1: M.left,
      x2: M.left + iw,
      y1: M.top + ih,
      y2: M.top + ih,
    }),
    s(
      "text",
      {
        class: "axis-title",
        x: M.left + iw / 2,
        y: H - 4,
        "text-anchor": "middle",
      },
      o.x.label,
    ),
    s(
      "text",
      {
        class: "axis-title",
        x: 12,
        y: M.top + ih / 2,
        "text-anchor": "middle",
        transform: `rotate(-90 12 ${M.top + ih / 2})`,
      },
      o.y.label,
    ),
  );
  svg.append(grid);

  for (const vl of o.vlines ?? []) {
    svg.append(
      s("line", {
        class: "chart-vline",
        x1: X(vl.x),
        x2: X(vl.x),
        y1: M.top,
        y2: M.top + ih,
      }),
    );
    if (vl.label)
      svg.append(
        s(
          "text",
          { class: "chart-vlabel", x: X(vl.x) + 4, y: M.top + 10 },
          vl.label,
        ),
      );
  }

  const clip = `clip${Math.random().toString(36).slice(2)}`;
  svg.append(
    s(
      "clipPath",
      { id: clip },
      s("rect", { x: M.left, y: M.top - 6, width: iw, height: ih + 12 }),
    ),
  );
  const plot = s("g", { "clip-path": `url(#${clip})` });
  svg.append(plot);

  for (const se of o.series) {
    if (se.band && se.band.length > 1) {
      const top = se.band.map((b) => `${X(b.x)},${Y(b.hi)}`);
      const bot = [...se.band].reverse().map((b) => `${X(b.x)},${Y(b.lo)}`);
      plot.append(
        s("polygon", {
          points: [...top, ...bot].join(" "),
          fill: se.color,
          "fill-opacity": 0.12,
          stroke: "none",
        }),
      );
    }
  }
  for (const se of o.series) {
    if (se.points.length > 1) {
      plot.append(
        s("polyline", {
          points: se.points.map((p) => `${X(p.x)},${Y(p.y)}`).join(" "),
          fill: "none",
          stroke: se.color,
          "stroke-width": 2,
          "stroke-dasharray": se.dashed ? "5 4" : undefined,
          "stroke-linejoin": "round",
          "stroke-linecap": "round",
          opacity: se.dashed ? 0.75 : 1,
        }),
      );
    }
    if (se.dots || se.points.length === 1)
      for (const p of se.points)
        plot.append(
          s("circle", {
            class: "dot",
            cx: X(p.x),
            cy: Y(p.y),
            r: 4,
            fill: se.color,
          }),
        );
    for (const p of se.hollow ?? []) {
      plot.append(
        s("circle", {
          class: "dot-hollow",
          cx: X(p.x),
          cy: Y(p.y),
          r: 5,
          stroke: se.color,
        }),
      );
    }
    if (se.endLabel && se.points.length > 0) {
      const last = se.points[se.points.length - 1];
      svg.append(
        s(
          "text",
          { class: "end-label", x: X(last.x) + 7, y: Y(last.y) + 4 },
          se.label,
        ),
      );
    }
  }
  for (const mk of o.marks ?? []) {
    svg.append(
      s("circle", {
        class: "dot",
        cx: X(mk.x),
        cy: Y(mk.y),
        r: 4.5,
        fill: "var(--ink)",
      }),
      s(
        "text",
        { class: "mark-label", x: X(mk.x) + 8, y: Y(mk.y) - 8 },
        mk.label,
      ),
    );
  }

  const fig = h("figure", { class: "chart-fig" });
  const wrap = h("div", { class: "chart-wrap" }, svg);
  fig.append(wrap);

  if (o.tooltip) {
    const cross = s("line", {
      class: "crosshair",
      y1: M.top,
      y2: M.top + ih,
      visibility: "hidden",
    });
    svg.append(cross);
    const tipEl = h("div", { class: "chart-tip", hidden: true });
    wrap.append(tipEl);
    const hit = s("rect", {
      x: M.left,
      y: M.top,
      width: iw,
      height: ih,
      fill: "transparent",
    });
    svg.append(hit);
    const move = (clientX: number) => {
      const r = svg.getBoundingClientRect();
      const px = ((clientX - r.left) / r.width) * W;
      let xv = o.x.min + ((px - M.left) / iw) * (o.x.max - o.x.min);
      if (o.hoverXs && o.hoverXs.length)
        xv = o.hoverXs.reduce((a, b) =>
          Math.abs(b - xv) < Math.abs(a - xv) ? b : a,
        );
      const content = o.tooltip!(xv);
      if (!content) return leave();
      cross.setAttribute("x1", String(X(xv)));
      cross.setAttribute("x2", String(X(xv)));
      cross.setAttribute("visibility", "visible");
      tipEl.replaceChildren(
        h("div", { class: "chart-tip-title" }, content.title),
        ...content.rows.map((row) =>
          h(
            "div",
            { class: "chart-tip-row" },
            h("span", {
              class: `key${row.dashed ? " key-dashed" : ""}`,
              style: `--c:${row.color}`,
            }),
            h("span", {}, row.label),
            h("b", {}, row.value),
          ),
        ),
      );
      tipEl.hidden = false;
      const left = (X(xv) / W) * r.width;
      tipEl.style.left = `${left > r.width / 2 ? left - tipEl.offsetWidth - 12 : left + 12}px`;
    };
    const leave = () => {
      cross.setAttribute("visibility", "hidden");
      tipEl.hidden = true;
    };
    hit.addEventListener("pointermove", (e) => move(e.clientX));
    hit.addEventListener("pointerleave", leave);
  }

  if (o.legend !== false) {
    const items = o.series.filter((se) => !se.noLegend);
    if (items.length > 1)
      fig.append(
        h(
          "figcaption",
          { class: "legend" },
          items.map((se) =>
            h(
              "span",
              { class: "legend-item" },
              h("span", {
                class: `key${se.dashed ? " key-dashed" : ""}`,
                style: `--c:${se.color}`,
              }),
              se.label,
            ),
          ),
        ),
      );
  }
  return fig;
}

export interface BarOpts {
  width?: number;
  height: number;
  bars: { x: number; y: number; highlight?: boolean }[];
  x: Axis;
  y: Axis;
  color: string;
  ariaLabel: string;
  tooltip: (b: { x: number; y: number }) => string;
}

/** Simple column chart for probabilities per step. */
export function barChart(o: BarOpts): HTMLElement {
  const W = o.width ?? 640;
  const H = o.height;
  const iw = W - M.left - M.right;
  const ih = H - M.top - M.bottom;
  const n = o.bars.length;
  const band = iw / Math.max(1, o.x.max - o.x.min + 1);
  const bw = Math.max(1, Math.min(24, band - 2));
  const X = (x: number) => M.left + (x - o.x.min) * band + band / 2;
  const Y = (y: number) =>
    M.top + ih - ((y - o.y.min) / (o.y.max - o.y.min || 1)) * ih;
  const fy = o.y.format ?? String;
  const svg = s("svg", {
    viewBox: `0 0 ${W} ${H}`,
    class: "chart",
    role: "img",
    "aria-label": o.ariaLabel,
  });
  for (const v of niceTicks(o.y.min, o.y.max, 4))
    svg.append(
      s("line", {
        class: "grid-line",
        x1: M.left,
        x2: M.left + iw,
        y1: Y(v),
        y2: Y(v),
      }),
      s(
        "text",
        { class: "tick", x: M.left - 8, y: Y(v) + 4, "text-anchor": "end" },
        fy(v),
      ),
    );
  const every = Math.max(1, Math.ceil(n / 16));
  for (const b of o.bars) {
    const top = Y(b.y);
    const hgt = Math.max(0, M.top + ih - top);
    const r = Math.min(4, bw / 2, hgt);
    const x0 = X(b.x) - bw / 2;
    const path =
      hgt > 0
        ? `M${x0},${M.top + ih}V${top + r}q0,${-r} ${r},${-r}h${bw - 2 * r}q${r},0 ${r},${r}V${M.top + ih}z`
        : "";
    const g = s(
      "g",
      { class: "bar" + (b.highlight ? " bar-hl" : "") },
      s("title", {}, o.tooltip(b)),
    );
    if (path) g.append(s("path", { d: path, fill: o.color }));
    g.append(
      s("rect", {
        x: X(b.x) - band / 2,
        y: M.top,
        width: band,
        height: ih,
        fill: "transparent",
      }),
    );
    svg.append(g);
    if ((b.x - o.x.min) % every === 0)
      svg.append(
        s(
          "text",
          {
            class: "tick",
            x: X(b.x),
            y: M.top + ih + 18,
            "text-anchor": "middle",
          },
          String(b.x),
        ),
      );
  }
  svg.append(
    s("line", {
      class: "axis",
      x1: M.left,
      x2: M.left + iw,
      y1: M.top + ih,
      y2: M.top + ih,
    }),
    s(
      "text",
      {
        class: "axis-title",
        x: M.left + iw / 2,
        y: H - 4,
        "text-anchor": "middle",
      },
      o.x.label,
    ),
    s(
      "text",
      {
        class: "axis-title",
        x: 12,
        y: M.top + ih / 2,
        "text-anchor": "middle",
        transform: `rotate(-90 12 ${M.top + ih / 2})`,
      },
      o.y.label,
    ),
  );
  return h(
    "figure",
    { class: "chart-fig" },
    h("div", { class: "chart-wrap" }, svg),
  );
}
