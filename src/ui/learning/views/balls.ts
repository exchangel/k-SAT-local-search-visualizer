import { codeWords } from "../../../algorithms/coveringCode";
import { bitsToString, popcount } from "../../../core/assignment";
import { ballSize, binom } from "../../../core/hamming";
import { mulberry32 } from "../../../core/prng";
import { t } from "../../../i18n";
import { segmented } from "../../components/controls";
import { fmtInt, h, s } from "../../components/dom";
import type { ViewCtx } from "./types";

interface Ball {
  center: number;
  p: number;
  /** Ball currently being searched. */
  active: boolean;
  /** Not yet used by the algorithm (5.3: code words still to come). */
  pending: boolean;
  slot: 0 | 1 | null;
}

const REAL_MAX_N = 5;

function collectBalls(ctx: ViewCtx): { balls: Ball[]; p: number } {
  const { session, index, entry } = ctx;
  const n = session.formula.n;
  const curStart = entry?.s.start ?? -1;
  if (session.algo === "ls-fixed") {
    const p =
      session.trace[0]?.ev.type === "start"
        ? (session.trace[0].ev as { p: number }).p
        : Math.floor(n / 2);
    return {
      p,
      balls: [
        { center: 0, p, active: curStart === 0, pending: false, slot: 0 },
        {
          center: 2 ** n - 1,
          p,
          active: curStart === 1,
          pending: false,
          slot: 1,
        },
      ],
    };
  }
  if (session.algo === "ls-code" && session.plan) {
    const used = session.starts.filter((st) => st.first <= index).length;
    const words = [...codeWords(session.plan)].map((w) =>
      parseInt(bitsToString(w), 2),
    );
    return {
      p: session.plan.p,
      balls: words.map((c, i) => ({
        center: c,
        p: session.plan!.p,
        active: i === curStart,
        pending: i >= used,
        slot: null,
      })),
    };
  }
  const p =
    session.starts.length && session.trace[0]?.ev.type === "start"
      ? (session.trace[0].ev as { p: number }).p
      : 0;
  const used = session.starts.filter((st) => st.first <= index);
  return {
    p,
    balls: used.map((st) => ({
      center: parseInt(st.alpha, 2),
      p,
      active: st.index === curStart,
      pending: false,
      slot: null,
    })),
  };
}

/** Hamming balls: the real hypercube for n ≤ 5, the book's symbolic picture otherwise. */
export function renderBalls(
  el: HTMLElement,
  ctx: ViewCtx,
  onViewChange: (v: "real" | "symbolic") => void,
): void {
  const { session, settings, entry } = ctx;
  const n = session.formula.n;
  const { balls, p } = collectBalls(ctx);
  const total = 2 ** n;
  const used = balls.filter((b) => !b.pending);
  const cover = new Uint16Array(total);
  for (const b of used)
    for (let x = 0; x < total; x++)
      if (popcount(x ^ b.center) <= b.p) cover[x]++;
  const covered = cover.reduce((a, c) => a + (c > 0 ? 1 : 0), 0);
  const real = n <= REAL_MAX_N && settings.ballView === "real";

  const head = h(
    "div",
    { class: "view-head" },
    h("h3", {}, t("balls.title")),
    n <= REAL_MAX_N
      ? segmented({
          label: t("balls.view"),
          tip: t("balls.view.tip"),
          compact: true,
          value: settings.ballView,
          options: [
            { value: "real", label: t("balls.real") },
            { value: "symbolic", label: t("balls.symbolic") },
          ],
          onChange: onViewChange,
        })
      : h("span", { class: "view-note" }, t("balls.symbolicOnly")),
  );

  const alpha = entry?.s.alpha ?? null;
  const pic = real
    ? hypercube(
        n,
        balls,
        cover,
        alpha,
        session.solutions,
        session.algo === "ls-fixed",
      )
    : symbolic(n, balls, p, session.algo);
  const picBox = h(
    "div",
    {},
    pic,
    real
      ? null
      : h("p", { class: "view-note sym-caption" }, t("balls.sym.note")),
  );
  el.replaceChildren(
    head,
    h(
      "div",
      { class: "balls-body" },
      picBox,
      numbers(ctx, balls, p, covered, total),
    ),
  );
}

function hypercube(
  n: number,
  balls: Ball[],
  cover: Uint16Array,
  alpha: string | null,
  solutions: number[],
  twoBalls: boolean,
): SVGElement {
  const total = 2 ** n;
  const rows: number[][] = Array.from({ length: n + 1 }, () => []);
  for (let x = 0; x < total; x++) rows[popcount(x)].push(x);
  const W = 560;
  const rowH = n <= 3 ? 70 : 58;
  const H = n * rowH + 60;
  const pos = new Map<number, { x: number; y: number }>();
  rows.forEach((row, w) => {
    row.forEach((x, i) => {
      pos.set(x, { x: ((i + 1) * W) / (row.length + 1), y: H - 30 - w * rowH });
    });
  });
  const svg = s("svg", {
    class: "cube",
    viewBox: `0 0 ${W} ${H}`,
    role: "img",
    "aria-label": t("balls.cube.aria", { n }),
  });
  const edges = s("g", { class: "cube-edges" });
  for (let x = 0; x < total; x++)
    for (let b = 0; b < n; b++) {
      const y = x ^ (1 << b);
      if (y > x) {
        const a = pos.get(x)!;
        const c = pos.get(y)!;
        edges.append(s("line", { x1: a.x, y1: a.y, x2: c.x, y2: c.y }));
      }
    }
  svg.append(edges);
  const active = balls.find((b) => b.active);
  const alphaIdx = alpha ? parseInt(alpha, 2) : -1;
  const sol = new Set(solutions);
  for (let x = 0; x < total; x++) {
    const { x: cx, y: cy } = pos.get(x)!;
    const g = s("g", {
      class: "cube-node",
      transform: `translate(${cx},${cy})`,
    });
    const inA =
      twoBalls &&
      popcount(x ^ balls[0].center) <= balls[0].p &&
      !balls[0].pending;
    const inB =
      twoBalls &&
      popcount(x ^ balls[1].center) <= balls[1].p &&
      !balls[1].pending;
    const r = 11;
    if (twoBalls && inA && inB) {
      g.append(
        s("path", { d: `M0,${-r} A${r},${r} 0 0 0 0,${r} Z`, class: "fill-a" }),
        s("path", { d: `M0,${-r} A${r},${r} 0 0 1 0,${r} Z`, class: "fill-b" }),
      );
    } else if (twoBalls && (inA || inB)) {
      g.append(s("circle", { r, class: inA ? "fill-a" : "fill-b" }));
    } else if (!twoBalls && cover[x] > 0) {
      g.append(
        s("circle", {
          r,
          class: "fill-a",
          "fill-opacity": Math.min(1, 0.35 + 0.2 * cover[x]),
        }),
      );
    } else {
      g.append(s("circle", { r, class: "fill-none" }));
    }
    g.append(s("circle", { r, class: "cube-ring" }));
    if (active && popcount(x ^ active.center) <= active.p)
      g.append(s("circle", { r: r + 3.5, class: "ring-active" }));
    if (balls.some((b) => b.center === x && !twoBalls))
      g.append(
        s("rect", {
          x: -3.5,
          y: -3.5,
          width: 7,
          height: 7,
          class: b2c(balls, x),
        }),
      );
    if (sol.has(x))
      g.append(s("path", { d: "M0,-5 L5,0 L0,5 L-5,0 Z", class: "sol-mark" }));
    if (x === alphaIdx)
      g.append(s("circle", { r: r + 7, class: "ring-alpha" }));
    const label = bitsToString(
      Array.from({ length: n }, (_, i) => (x >> (n - 1 - i)) & 1),
    );
    g.append(
      s(
        "text",
        {
          class: `cube-label${x === alphaIdx ? " current" : ""}`,
          y: n >= 5 ? 26 : 27,
          "text-anchor": "middle",
        },
        label,
      ),
    );
    g.append(s("title", {}, `${label}${sol.has(x) ? " ✓" : ""}`));
    svg.append(g);
  }
  return svg;
}

const b2c = (balls: Ball[], x: number) => {
  const b = balls.find((bb) => bb.center === x);
  return b?.pending ? "center-mark pending" : "center-mark";
};

function symbolic(
  n: number,
  balls: Ball[],
  p: number,
  algo: string,
): SVGElement {
  const W = 560;
  const H = 260;
  const pad = 14;
  const svg = s("svg", {
    class: "symbolic",
    viewBox: `0 0 ${W} ${H}`,
    role: "img",
    "aria-label": t("balls.sym.aria"),
  });
  svg.append(
    s("rect", {
      class: "space",
      x: pad,
      y: pad,
      width: W - 2 * pad,
      height: H - 2 * pad,
      rx: 4,
    }),
  );
  svg.append(
    s(
      "text",
      {
        class: "space-label",
        x: W - pad - 8,
        y: H - pad - 8,
        "text-anchor": "end",
      },
      `{0,1}${supN(n)}  (2${supN(n)} = ${fmtInt(2 ** n)})`,
    ),
  );
  const area = (W - 2 * pad) * (H - 2 * pad);
  // Circle area ∝ ball size: makes the share of {0,1}ⁿ visible. Positions are illustrative only.
  const R = Math.max(
    6,
    Math.sqrt(((ballSize(n, p) / 2 ** n) * area) / Math.PI),
  );
  const clipId = `sp${Math.random().toString(36).slice(2)}`;
  svg.append(
    s(
      "clipPath",
      { id: clipId },
      s("rect", {
        x: pad,
        y: pad,
        width: W - 2 * pad,
        height: H - 2 * pad,
        rx: 4,
      }),
    ),
  );
  const g = s("g", { "clip-path": `url(#${clipId})` });
  svg.append(g);
  const posOf = (b: Ball, i: number) => {
    if (algo === "ls-fixed")
      return { x: i === 0 ? W * 0.32 : W * 0.68, y: H / 2 };
    const rng = mulberry32(b.center * 2654435761 + 7);
    // Keep small balls fully inside the rectangle; large ones are centered more tightly.
    const mx = Math.min(R, (W - 2 * pad) / 2);
    const my = Math.min(R, (H - 2 * pad) / 2);
    return {
      x: pad + mx + rng.next() * (W - 2 * pad - 2 * mx),
      y: pad + my + rng.next() * (H - 2 * pad - 2 * my),
    };
  };
  balls.forEach((b, i) => {
    const { x, y } = posOf(b, i);
    const cls =
      algo === "ls-fixed" ? (i === 0 ? "fill-a" : "fill-b") : "fill-a";
    g.append(
      s("circle", {
        cx: x,
        cy: y,
        r: R,
        class: `sym-ball ${cls}${b.pending ? " pending" : ""}${b.active ? " active" : ""}`,
      }),
    );
    g.append(s("circle", { cx: x, cy: y, r: 2.5, class: "sym-center" }));
  });
  const act = balls.findIndex((b) => b.active);
  if (act >= 0) {
    const { x, y } = posOf(balls[act], act);
    g.append(
      s("line", {
        class: "radius-arrow",
        x1: x,
        y1: y,
        x2: x + R * 0.92,
        y2: y,
      }),
    );
    g.append(
      s(
        "text",
        {
          class: "radius-label",
          x: x + R * 0.45,
          y: y - 7,
          "text-anchor": "middle",
        },
        `p = ${p}`,
      ),
    );
  }
  return svg;
}

const SUP: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};
const supN = (n: number) =>
  n < 10 ? String(n).replace(/\d/g, (c) => SUP[c]) : "ⁿ";

function numbers(
  ctx: ViewCtx,
  balls: Ball[],
  p: number,
  covered: number,
  total: number,
): HTMLElement {
  const { session } = ctx;
  const n = session.formula.n;
  const size = ballSize(n, p);
  const sumTerms = Array.from({ length: p + 1 }, (_, i) => binom(n, i)).join(
    " + ",
  );
  const row = (label: string, value: string, tip?: string) =>
    h(
      "div",
      { class: "num-row", "data-tip": tip },
      h("dt", {}, label),
      h("dd", {}, value),
    );
  const pct = (x: number) => `${((100 * x) / total).toFixed(1)} %`;
  const items: HTMLElement[] = [
    row("|Hₚ|", `${sumTerms} = ${fmtInt(size)}`, t("balls.size.tip")),
  ];
  if (session.algo === "ls-fixed") {
    const overlap = countOverlap(n, p);
    items.push(
      row(t("balls.overlap"), fmtInt(overlap), t("balls.overlap.tip")),
      row(
        t("balls.union"),
        `${fmtInt(size)} + ${fmtInt(size)} − ${fmtInt(overlap)} = ${fmtInt(2 * size - overlap)}`,
      ),
      row(
        t("balls.coverage"),
        `${fmtInt(Math.min(total, 2 * size - overlap))} / ${fmtInt(total)} (${pct(Math.min(total, 2 * size - overlap))})`,
      ),
    );
  } else {
    const used = balls.filter((b) => !b.pending).length;
    const totalBalls =
      session.algo === "ls-code"
        ? balls.length
        : (session.starts[0] &&
            (session.trace[session.starts[0].first].ev as { total: number })
              .total) ||
          used;
    items.push(
      row(
        session.algo === "ls-code" ? t("balls.words") : t("balls.starts"),
        `${fmtInt(used)} / ${fmtInt(totalBalls)}`,
      ),
    );
    items.push(
      row(
        t("balls.coverage"),
        `${fmtInt(covered)} / ${fmtInt(total)} (${pct(covered)})`,
        t("balls.coverage.tip"),
      ),
    );
    if (session.algo === "ls-random") {
      const expected = 1 - (1 - size / total) ** used;
      items.push(
        row(
          t("balls.expected"),
          `${(100 * expected).toFixed(1)} %`,
          t("balls.expected.tip"),
        ),
      );
    }
  }
  return h(
    "div",
    { class: "balls-numbers" },
    h("dl", {}, items),
    h(
      "div",
      { class: "mini-legend vertical" },
      session.algo === "ls-fixed"
        ? [
            h("span", {}, h("i", { class: "lg-dot fill-a" }), t("balls.lg.a")),
            h("span", {}, h("i", { class: "lg-dot fill-b" }), t("balls.lg.b")),
          ]
        : h(
            "span",
            {},
            h("i", { class: "lg-dot fill-a" }),
            t("balls.lg.covered"),
          ),
      h("span", {}, h("i", { class: "lg-ring-alpha" }), t("balls.lg.alpha")),
      h("span", {}, h("i", { class: "lg-sol" }), t("balls.lg.sol")),
    ),
  );
}

/** |H_p(0ⁿ) ∩ H_p(1ⁿ)| = Σ C(n, w) over weights w with w ≤ p and n − w ≤ p. */
function countOverlap(n: number, p: number): number {
  let c = 0;
  for (let w = 0; w <= n; w++) if (w <= p && n - w <= p) c += binom(n, w);
  return c;
}
