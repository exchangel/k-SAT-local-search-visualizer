import { ALGO_IDS, type AlgoId } from "../../algorithms";
import { greedyCode } from "../../algorithms/coveringCode";
import { lsRandomStarts } from "../../algorithms/lsRandom";
import { schoeningRuns } from "../../algorithms/schoening";
import { bestDelta } from "../../analysis/entropy";
import { errorBound54, runSuccessProbability } from "../../analysis/markov";
import { worstCaseEvals } from "../../analysis/theory";
import { t, type Key } from "../../i18n";
import { compareParams } from "../../worker/compareParams";
import type { CompareConfig, WorkerMsg } from "../../worker/protocol";
import { lineChart, type Series } from "../components/chart";
import {
  button,
  numberInput,
  segmented,
  slider,
  toggle,
} from "../components/controls";
import { fmtInt, fmtNum, fmtSci, h, richText } from "../components/dom";
import { icon } from "../components/icons";
import { openHelp } from "../help/help";

interface Point {
  rep: number;
  evals: number;
  flips: number;
  found: boolean;
  aborted: boolean;
}

const COLORS: Record<AlgoId, string> = {
  naive: "var(--series-1)",
  "ls-fixed": "var(--series-2)",
  "ls-random": "var(--series-3)",
  "ls-code": "var(--series-4)",
  schoening: "var(--series-5)",
};

const RATIO: Record<number, number> = { 3: 4.26, 4: 9.93, 5: 21.12 };

const DEFAULT_MAX_N: Record<AlgoId, number> = {
  naive: 26,
  "ls-fixed": 30,
  "ls-random": 30,
  "ls-code": 28,
  schoening: 36,
};

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return NaN;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

export class ComparisonPage {
  readonly el = h("div", { class: "compare" });
  private cfg: CompareConfig = {
    nMin: 10,
    nMax: 24,
    nStep: 2,
    k: 3,
    instance: "unsat",
    ratio: RATIO[3],
    c: 20,
    reps: 5,
    budget: 5e8,
    lengthFactor: 1,
    n0: 4,
    R: 1,
    algos: [...ALGO_IDS],
    maxN: { ...DEFAULT_MAX_N },
    seed: 1,
  };
  private showTheory = true;
  private results = new Map<string, Point[]>();
  private ranCfg: CompareConfig | null = null;
  private worker: Worker | null = null;
  private progress = h("div", { class: "progress", hidden: true });
  private plotEl = h("div", { class: "plot" });
  private tableEl = h("div", { class: "table-wrap" });
  private runBtn: HTMLButtonElement | null = null;
  private drawQueued = false;

  constructor() {
    this.render();
  }

  render(): void {
    const left = h(
      "aside",
      {
        class: "col col-left compare-controls",
        "aria-label": t("cmp.controls"),
      },
      this.controls(),
    );
    const notes = h(
      "section",
      { class: "panel notes" },
      h("h2", {}, t("cmp.notes.title")),
      richText(t("cmp.notes.body")),
      richText(t("cmp.notes.code", { bases: this.codeBases() })),
    );
    const main = h(
      "main",
      { class: "col col-main", id: "main" },
      h(
        "div",
        { class: "algo-head" },
        h(
          "div",
          {},
          h("h1", {}, t("mode.compare")),
          h("p", { class: "algo-lead" }, t("cmp.lead")),
        ),
        h(
          "button",
          {
            type: "button",
            class: "btn btn-ghost help-btn",
            onclick: () => openHelp("compare"),
          },
          icon("help"),
          t("help.open"),
        ),
      ),
      h(
        "section",
        { class: "panel plot-panel" },
        h("h2", {}, t("cmp.plot.title")),
        this.plotEl,
      ),
      h(
        "section",
        { class: "panel" },
        h("h2", {}, t("cmp.table.title")),
        this.tableEl,
      ),
      notes,
    );
    this.el.replaceChildren(left, main);
    this.draw();
  }

  private codeBases(): string {
    const k = this.cfg.k;
    return (
      [
        [4, 1],
        [8, 2],
        [12, 3],
      ] as const
    )
      .map(
        ([n0, R]) =>
          `(${n0}, ${R}): ${fmtNum(k ** (R / n0) * greedyCode(n0, R).length ** (1 / n0), 3)}`,
      )
      .join(", ");
  }

  private controls(): HTMLElement[] {
    const c = this.cfg;
    const set = (fn: () => void, rerender = false) => {
      fn();
      if (rerender) this.render();
    };
    const algoList = h(
      "div",
      { class: "algo-checks" },
      ALGO_IDS.map((id) => {
        const cb = h("input", {
          type: "checkbox",
          checked: c.algos.includes(id),
          onchange: () => {
            c.algos = ALGO_IDS.filter((a) =>
              a === id ? cb.checked : c.algos.includes(a),
            );
          },
        });
        const maxIn = h("input", {
          type: "number",
          min: 4,
          max: 60,
          value: String(c.maxN[id]),
          class: "max-n",
          "aria-label": t("cmp.maxN.aria", { algo: t(`tab.${id}` as Key) }),
          onchange: () => {
            const v = Math.max(
              4,
              Math.min(60, Number(maxIn.value) || DEFAULT_MAX_N[id]),
            );
            maxIn.value = String(v);
            c.maxN[id] = v;
          },
        });
        return h(
          "div",
          { class: "algo-check" },
          h(
            "label",
            {},
            cb,
            h("span", { class: "key", style: `--c:${COLORS[id]}` }),
            t(`tab.${id}` as Key),
          ),
          h(
            "label",
            { class: "max-n-label", "data-tip": t("cmp.maxN.tip") },
            "n ≤ ",
            maxIn,
          ),
        );
      }),
    );

    this.runBtn = button("", () => this.start(), { kind: "primary" });
    this.runBtn.replaceChildren(icon("play"), t("cmp.run"));
    const stopBtn = button("", () => this.stopRun(), { kind: "ghost" });
    stopBtn.replaceChildren(icon("stop"), t("cmp.stop"));

    return [
      h(
        "section",
        { class: "panel" },
        h("h2", {}, t("cmp.instance")),
        segmented({
          label: t("cmp.instanceType"),
          tip: t("cmp.instanceType.tip"),
          value: c.instance,
          options: [
            { value: "unsat", label: t("inst.unsat"), tip: t("cmp.unsat.tip") },
            {
              value: "planted",
              label: t("cmp.planted"),
              tip: t("cmp.planted.tip"),
            },
          ],
          onChange: (v) => set(() => (c.instance = v), true),
        }),
        segmented({
          label: "k",
          tip: t("inst.k.tip"),
          value: String(c.k) as "3" | "4" | "5",
          options: (["3", "4", "5"] as const).map((x) => ({
            value: x,
            label: x,
          })),
          onChange: (v) =>
            set(() => {
              c.k = Number(v);
              c.ratio = RATIO[c.k];
            }, true),
        }),
        h(
          "div",
          { class: "ctl-row" },
          numberInput({
            label: t("cmp.nMin"),
            value: c.nMin,
            min: 4,
            max: 60,
            width: "4.5em",
            onChange: (v) => (c.nMin = v ?? 10),
          }),
          numberInput({
            label: t("cmp.nMax"),
            value: c.nMax,
            min: 4,
            max: 60,
            width: "4.5em",
            onChange: (v) => (c.nMax = v ?? 24),
          }),
          numberInput({
            label: t("cmp.nStep"),
            value: c.nStep,
            min: 1,
            max: 10,
            width: "4em",
            onChange: (v) => (c.nStep = v ?? 2),
          }),
        ),
        numberInput({
          label: t("cmp.ratio"),
          tip: t("cmp.ratio.tip"),
          value: c.ratio,
          min: 1,
          max: 30,
          step: 0.01,
          width: "6em",
          onChange: (v) => (c.ratio = v ?? RATIO[c.k]),
        }),
        c.instance === "planted"
          ? slider({
              label: t("cmp.reps"),
              tip: t("cmp.reps.tip"),
              min: 1,
              max: 25,
              value: c.reps,
              onInput: (v) => (c.reps = v),
            })
          : h("p", { class: "inst-note" }, t("cmp.unsat.once")),
        numberInput({
          label: t("inst.seed"),
          value: c.seed,
          min: 0,
          max: 999999,
          width: "6em",
          onChange: (v) => (c.seed = v ?? 1),
        }),
      ),
      h(
        "section",
        { class: "panel" },
        h("h2", {}, t("cmp.algos")),
        slider({
          label: "c",
          tip: t("cmp.c.tip"),
          min: 1,
          max: 30,
          value: c.c,
          onInput: (v) => (c.c = v),
        }),
        segmented({
          label: t("param.L"),
          tip: t("param.L.tip"),
          value: String(c.lengthFactor) as "1" | "3",
          options: [
            { value: "1", label: "L = n" },
            { value: "3", label: "L = 3n" },
          ],
          onChange: (v) => (c.lengthFactor = v === "3" ? 3 : 1),
        }),
        segmented({
          label: t("param.code.preset"),
          tip: t("param.code.preset.tip"),
          value: `${c.n0},${c.R}`,
          options: ["4,1", "8,2", "12,3"].map((v) => ({
            value: v,
            label: `(${v.replace(",", ", ")})`,
          })),
          onChange: (v) => {
            const [a, b] = v.split(",").map(Number);
            c.n0 = a;
            c.R = b;
          },
        }),
        h(
          "p",
          { class: "inst-note" },
          t("cmp.delta.note", { d: fmtNum(bestDelta(c.k), 3) }),
        ),
        algoList,
      ),
      h(
        "section",
        { class: "panel" },
        h("h2", {}, t("cmp.run.title")),
        numberInput({
          label: t("cmp.budget"),
          tip: t("cmp.budget.tip"),
          value: c.budget,
          min: 1000,
          max: 1e10,
          step: 1000,
          width: "9em",
          onChange: (v) => (c.budget = v ?? 5e8),
        }),
        toggle({
          label: t("cmp.theory"),
          tip: t("cmp.theory.tip"),
          value: this.showTheory,
          onChange: (v) => ((this.showTheory = v), this.draw()),
        }),
        h("div", { class: "ctl-row" }, this.runBtn, stopBtn),
        this.progress,
      ),
    ];
  }

  private start(): void {
    this.stopRun();
    const c = this.cfg;
    if (c.nMin > c.nMax) [c.nMin, c.nMax] = [c.nMax, c.nMin];
    c.nMin = Math.max(c.nMin, c.k);
    this.results.clear();
    this.ranCfg = JSON.parse(JSON.stringify(c)) as CompareConfig;
    this.worker = new Worker(
      new URL("../../worker/runner.ts", import.meta.url),
      { type: "module" },
    );
    this.worker.onmessage = (e: MessageEvent<WorkerMsg>) => this.onMsg(e.data);
    this.worker.onerror = (e) =>
      this.setProgress(t("cmp.error", { msg: e.message }), 0, true);
    this.worker.postMessage(this.ranCfg);
    this.setProgress(t("cmp.starting"), 0, false);
    this.draw();
  }

  private stopRun(): void {
    if (!this.worker) return;
    this.worker.terminate();
    this.worker = null;
    this.setProgress(t("cmp.stopped"), -1, true);
  }

  private onMsg(msg: WorkerMsg): void {
    if (msg.type === "point") {
      const key = `${msg.algo}|${msg.n}`;
      const arr = this.results.get(key) ?? [];
      arr.push({
        rep: msg.rep,
        evals: msg.evals,
        flips: msg.flips,
        found: msg.found,
        aborted: msg.aborted,
      });
      this.results.set(key, arr);
      this.queueDraw();
    } else if (msg.type === "progress") {
      this.setProgress(
        t("cmp.progress", {
          algo: t(`tab.${msg.algo}` as Key),
          n: msg.n,
          done: msg.done,
          total: msg.total,
        }),
        msg.done / Math.max(1, msg.total),
        false,
      );
    } else if (msg.type === "done") {
      this.worker?.terminate();
      this.worker = null;
      this.setProgress(t("cmp.done"), 1, true);
      this.draw();
    } else {
      this.setProgress(t("cmp.error", { msg: msg.message }), 0, true);
    }
  }

  private setProgress(text: string, frac: number, finished: boolean): void {
    this.progress.hidden = false;
    this.progress.replaceChildren(
      h(
        "div",
        { class: "progress-track" },
        h("div", {
          class: "progress-fill",
          style: `width:${Math.max(0, frac) * 100}%`,
        }),
      ),
      h("p", { class: "progress-text", role: "status" }, text),
    );
    this.progress.classList.toggle("finished", finished);
  }

  private queueDraw(): void {
    if (this.drawQueued) return;
    this.drawQueued = true;
    requestAnimationFrame(() => {
      this.drawQueued = false;
      this.draw();
    });
  }

  private draw(): void {
    const cfg = this.ranCfg ?? this.cfg;
    const params = compareParams(cfg);
    const ns: number[] = [];
    for (let n = cfg.nMin; n <= cfg.nMax; n += cfg.nStep) ns.push(n);
    const series: Series[] = [];
    let yMax = 10;
    let yMin = Infinity;
    const stats = new Map<
      string,
      {
        med: number;
        lo: number;
        hi: number;
        aborted: number;
        found: number;
        total: number;
        flips: number;
      }
    >();

    for (const algo of cfg.algos) {
      const pts: { x: number; y: number }[] = [];
      const band: { x: number; lo: number; hi: number }[] = [];
      const hollow: { x: number; y: number }[] = [];
      for (const n of ns) {
        const arr = this.results.get(`${algo}|${n}`);
        if (!arr || arr.length === 0) continue;
        const ok = arr.filter((p) => !p.aborted);
        const ev = ok.map((p) => p.evals).sort((a, b) => a - b);
        const fl = ok.map((p) => p.flips).sort((a, b) => a - b);
        const st = {
          med: quantile(ev, 0.5),
          lo: quantile(ev, 0.25),
          hi: quantile(ev, 0.75),
          aborted: arr.length - ok.length,
          found: arr.filter((p) => p.found).length,
          total: arr.length,
          flips: quantile(fl, 0.5),
        };
        stats.set(`${algo}|${n}`, st);
        if (ok.length) {
          pts.push({ x: n, y: Math.max(1, st.med) });
          band.push({ x: n, lo: Math.max(1, st.lo), hi: Math.max(1, st.hi) });
          yMax = Math.max(yMax, st.hi);
          yMin = Math.min(yMin, Math.max(1, st.lo));
        }
        if (st.aborted) hollow.push({ x: n, y: cfg.budget });
      }
      if (hollow.length) yMax = Math.max(yMax, cfg.budget);
      series.push({
        id: algo,
        label: t(`tab.${algo}` as Key),
        color: COLORS[algo],
        points: pts,
        band: cfg.instance === "planted" && cfg.reps > 1 ? band : undefined,
        hollow,
        dots: true,
      });
      if (this.showTheory) {
        const th = ns.map((n) => ({
          x: n,
          y: worstCaseEvals(algo, n, cfg.k, params),
        }));
        th.forEach(
          (p) => ((yMax = Math.max(yMax, p.y)), (yMin = Math.min(yMin, p.y))),
        );
        series.push({
          id: `${algo}-th`,
          label: `${t(`tab.${algo}` as Key)} (${t("cmp.theoryShort")})`,
          color: COLORS[algo],
          points: th,
          dashed: true,
          noLegend: true,
        });
      }
    }
    if (!Number.isFinite(yMin)) yMin = 1;
    const empty = this.results.size === 0;
    const chart = lineChart({
      width: Math.max(560, Math.min(980, this.plotEl.clientWidth || 860)),
      height: 420,
      x: {
        min: ns[0] ?? 0,
        max: ns[ns.length - 1] ?? 1,
        label: "n",
        ticks: ns,
      },
      y: {
        min: 10 ** Math.floor(Math.log10(yMin)),
        max: 10 ** Math.ceil(Math.log10(yMax)),
        label: t("cmp.plot.y"),
        log: true,
        format: (v) => (v < 10 ? fmtInt(v) : `10${supE(v)}`),
      },
      series,
      ariaLabel: t("cmp.plot.title"),
      hoverXs: ns,
      tooltip: (x) => ({
        title: `n = ${x}`,
        rows: cfg.algos.flatMap((algo) => {
          const st = stats.get(`${algo}|${x}`);
          const rows = [];
          if (st)
            rows.push({
              color: COLORS[algo],
              label: t(`tab.${algo}` as Key),
              value:
                st.total === st.aborted
                  ? t("cmp.aborted")
                  : fmtSci(st.med, 2) +
                    (st.aborted ? ` (${st.aborted}× ${t("cmp.aborted")})` : ""),
            });
          if (this.showTheory)
            rows.push({
              color: COLORS[algo],
              label: `${t(`tab.${algo}` as Key)} ${t("cmp.theoryShort")}`,
              value: fmtSci(worstCaseEvals(algo, x, cfg.k, params), 2),
              dashed: true,
            });
          return rows;
        }),
      }),
    });
    this.plotEl.replaceChildren(
      chart,
      h(
        "p",
        { class: "plot-note" },
        h("span", { class: "key key-dashed", style: "--c:var(--ink-2)" }),
        t("cmp.plot.legendTheory"),
        h("span", { class: "hollow-key" }),
        t("cmp.plot.legendAborted"),
        cfg.instance === "planted" && cfg.reps > 1
          ? [h("span", { class: "band-key" }), t("cmp.plot.legendBand")]
          : null,
      ),
      empty ? h("p", { class: "empty" }, t("cmp.empty")) : "",
    );
    this.drawTable(cfg, ns, stats);
  }

  private drawTable(
    cfg: CompareConfig,
    ns: number[],
    stats: Map<
      string,
      {
        med: number;
        aborted: number;
        found: number;
        total: number;
        flips: number;
      }
    >,
  ): void {
    const params = compareParams(cfg);
    const rows: HTMLElement[] = [];
    for (const n of ns)
      for (const algo of cfg.algos) {
        const st = stats.get(`${algo}|${n}`);
        if (!st) continue;
        let err: string;
        if (algo === "ls-random") err = `e^−c = ${fmtSci(Math.exp(-cfg.c), 2)}`;
        else if (algo === "schoening") {
          const q = runSuccessProbability(n, cfg.k, cfg.lengthFactor * n);
          err = `(1 − q)^t = ${fmtSci(errorBound54(q, schoeningRuns(n, cfg.k, params.schoening)), 2)}`;
        } else err = t("cmp.deterministic");
        const success =
          cfg.instance === "unsat"
            ? st.aborted
              ? t("cmp.aborted")
              : t("cmp.correctUnsat")
            : `${st.found} / ${st.total}${st.aborted ? ` (${st.aborted}× ${t("cmp.aborted")})` : ""}`;
        const theory = worstCaseEvals(algo, n, cfg.k, params);
        const exact =
          cfg.instance === "unsat" && !st.aborted
            ? st.med === theory
              ? " ✓"
              : " ≠"
            : "";
        rows.push(
          h(
            "tr",
            {},
            h("td", {}, String(n)),
            h(
              "td",
              {},
              h("span", { class: "key", style: `--c:${COLORS[algo]}` }),
              t(`tab.${algo}` as Key),
            ),
            h(
              "td",
              { class: "num" },
              st.total === st.aborted ? "–" : fmtInt(st.med),
            ),
            h("td", { class: "num" }, fmtInt(theory) + exact),
            h(
              "td",
              { class: "num" },
              st.total === st.aborted ? "–" : fmtInt(st.flips),
            ),
            h("td", {}, success),
            h("td", { class: "num" }, err),
            h(
              "td",
              { class: "num" },
              algo === "ls-random"
                ? fmtInt(lsRandomStarts(n, params["ls-random"]))
                : algo === "schoening"
                  ? fmtInt(schoeningRuns(n, cfg.k, params.schoening))
                  : "–",
            ),
          ),
        );
      }
    if (rows.length === 0) {
      this.tableEl.replaceChildren(
        h("p", { class: "empty" }, t("cmp.table.empty")),
      );
      return;
    }
    const heads: Key[] = [
      "cmp.th.n",
      "cmp.th.algo",
      "cmp.th.evals",
      "cmp.th.theory",
      "cmp.th.flips",
      "cmp.th.success",
      "cmp.th.error",
      "cmp.th.t",
    ];
    this.tableEl.replaceChildren(
      h(
        "table",
        { class: "data-table cmp-table" },
        h(
          "thead",
          {},
          h(
            "tr",
            {},
            heads.map((k) => h("th", {}, t(k))),
          ),
        ),
        h("tbody", {}, rows),
      ),
      h(
        "p",
        { class: "view-meta" },
        cfg.instance === "planted"
          ? t("cmp.table.noteSat")
          : t("cmp.table.noteUnsat"),
      ),
    );
  }
}

const SUPS: Record<string, string> = {
  "-": "⁻",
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
const supE = (v: number) =>
  String(Math.round(Math.log10(v))).replace(/[-0-9]/g, (ch) => SUPS[ch]);
