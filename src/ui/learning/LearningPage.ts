import { ALGO_IDS, type AlgoId } from "../../algorithms";
import { nearestSolutionDistance } from "../../core/solutions";
import { t, type Key } from "../../i18n";
import { toggle } from "../components/controls";
import { fmtInt, h } from "../components/dom";
import { icon } from "../components/icons";
import { hammingStr } from "../format";
import { EXPERIMENTS, openHelp } from "../help/help";
import {
  buildFormulaList,
  buildInstanceControls,
  buildSolutions,
  type FormulaList,
} from "./instancePanel";
import { logLine, narrate } from "./narrate";
import { buildParams, derivedText } from "./params";
import { pseudocode } from "./pseudocode";
import {
  buildSession,
  defaultLearnSettings,
  type LearnSettings,
  type LearnTab,
  type Session,
} from "./session";
import { renderTheory } from "./theory";
import { renderBalls } from "./views/balls";
import { renderCode } from "./views/code";
import { renderMarkov } from "./views/markov";
import { renderNaiveGrid } from "./views/naiveGrid";
import { renderStrip } from "./views/strip";
import { renderTree } from "./views/tree";
import type { ViewCtx } from "./views/types";
import { renderWalk } from "./views/walk";

const TABS: LearnTab[] = [...ALGO_IDS, "theory"];
const TAB_SHORT: Record<LearnTab, Key> = {
  naive: "tab.naive",
  "ls-fixed": "tab.ls-fixed",
  "ls-random": "tab.ls-random",
  "ls-code": "tab.ls-code",
  schoening: "tab.schoening",
  theory: "tab.theory",
};
const SPEEDS = [0.5, 1, 2, 4, 8, 16, 40];
const LOG_WINDOW = 150;

type ViewName = "naive" | "tree" | "balls" | "code" | "walk" | "markov";

export class LearningPage {
  readonly el = h("div", { class: "learn" });
  private settings: LearnSettings = defaultLearnSettings();
  private session: Session;
  private index = 0;
  private prevIndex = -1;
  private timer: number | null = null;
  private speedIdx = 3;

  private formulaList: FormulaList | null = null;
  private refs: {
    strip?: HTMLElement;
    views: Partial<Record<ViewName, HTMLElement>>;
    narration?: HTMLElement;
    code?: HTMLElement;
    vars?: HTMLElement;
    log?: HTMLElement;
    counter?: HTMLElement;
    scrubber?: HTMLInputElement;
    playBtn?: HTMLButtonElement;
    derived?: HTMLElement;
    params?: HTMLElement;
    left?: HTMLElement;
  } = { views: {} };

  constructor() {
    this.session = buildSession(this.settings);
    this.render();
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => this.isAlgo() && this.show(), 150);
    });
  }

  private isAlgo(): boolean {
    return this.settings.tab !== "theory";
  }

  /** Mutates the settings and reruns the algorithm. */
  private update = (
    mutate: (s: LearnSettings) => void,
    rebuildParams = false,
  ): void => {
    const before =
      JSON.stringify(this.settings.instance) + this.settings.target;
    const tabBefore = this.settings.tab;
    mutate(this.settings);
    this.stop();
    if (this.settings.tab !== tabBefore) {
      this.recompute();
      this.render();
      return;
    }
    this.recompute();
    const instanceChanged =
      before !== JSON.stringify(this.settings.instance) + this.settings.target;
    if (instanceChanged) {
      this.renderLeft();
      this.renderParams();
    } else if (rebuildParams) this.renderParams();
    this.renderPseudocode();
    this.show();
  };

  private recompute(): void {
    this.session = buildSession(this.settings);
    this.index = 0;
    this.prevIndex = -1;
  }

  loadExperiment(topic: keyof typeof EXPERIMENTS): void {
    const fn = EXPERIMENTS[topic];
    if (!fn) return;
    this.stop();
    fn(this.settings);
    this.settings.target = null;
    this.recompute();
    this.render();
  }

  /** Full layout (tab, language or experiment change). */
  render(): void {
    this.stop();
    const tabs = h(
      "nav",
      { class: "algo-tabs", "aria-label": t("tabs.aria") },
      TABS.map((id) =>
        h(
          "button",
          {
            type: "button",
            class: "algo-tab",
            "aria-current": id === this.settings.tab ? "page" : undefined,
            "data-tip": t(
              id === "theory" ? "algo.theory" : (`algo.${id}` as Key),
            ),
            onclick: () =>
              id !== this.settings.tab && this.update((s) => (s.tab = id)),
          },
          h("span", { class: "tab-sec" }, t(`tab.sec.${id}` as Key)),
          h("span", { class: "tab-name" }, t(TAB_SHORT[id])),
        ),
      ),
    );

    if (!this.isAlgo()) {
      const helpBtn = h(
        "button",
        {
          type: "button",
          class: "btn btn-ghost help-btn",
          onclick: () => openHelp("theory"),
        },
        icon("help"),
        t("help.open"),
      );
      const body = h("div", { class: "theory-body" });
      this.el.replaceChildren(
        tabs,
        h(
          "div",
          { class: "theory-head" },
          h("div", {}, h("h1", {}, t("algo.theory")), h("p", {}, t("th.lead"))),
          helpBtn,
        ),
        body,
      );
      renderTheory(body);
      return;
    }

    const left = h("aside", {
      class: "col col-left",
      "aria-label": t("panel.instance"),
    });
    this.refs.left = left;
    const params = h("div", { class: "ctl-bar params-bar" });
    this.refs.params = params;
    this.refs.derived = h("p", { class: "derived" });
    this.refs.strip = h("section", {
      class: "strip",
      "aria-label": t("strip.aria"),
    });

    const views = h("div", { class: "views" });
    this.refs.views = {};
    for (const name of this.viewNames()) {
      const sec = h("section", { class: `view view-${name}` });
      this.refs.views[name] = sec;
      views.append(sec);
    }

    const algo = this.settings.tab as AlgoId;
    const helpBtn = h(
      "button",
      {
        type: "button",
        class: "btn btn-ghost help-btn",
        "data-tip": t("help.open.tip"),
        onclick: () => openHelp(algo, () => this.loadExperiment(algo)),
      },
      icon("help"),
      t("help.open"),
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
          h("h1", {}, t(`algo.${algo}` as Key)),
          h("p", { class: "algo-lead" }, t(`lead.${algo}` as Key)),
        ),
        helpBtn,
      ),
      params,
      this.refs.derived,
      this.refs.strip,
      views,
    );

    this.refs.narration = h("div", {
      class: "narration",
      "aria-live": "polite",
    });
    this.refs.code = h("div", { class: "code" });
    this.refs.vars = h("dl", { class: "vars" });
    this.refs.log = h("ol", { class: "log" });
    const right = h(
      "aside",
      { class: "col col-right", "aria-label": t("panel.explain") },
      h(
        "section",
        { class: "panel panel-narration" },
        h("h2", {}, t("panel.now")),
        this.refs.narration,
      ),
      h(
        "section",
        { class: "panel" },
        h("h2", {}, t("panel.code")),
        this.refs.code,
      ),
      h(
        "section",
        { class: "panel" },
        h("h2", {}, t("panel.vars")),
        this.refs.vars,
      ),
      h(
        "section",
        { class: "panel panel-log" },
        h("h2", {}, t("panel.log")),
        this.refs.log,
      ),
    );

    this.el.replaceChildren(
      tabs,
      h("div", { class: "learn-grid" }, left, main, right),
      this.transport(),
    );
    this.renderLeft();
    this.renderParams();
    this.renderPseudocode();
    this.show();
  }

  private viewNames(): ViewName[] {
    const balls: ViewName[] = this.settings.showBalls ? ["balls"] : [];
    switch (this.settings.tab) {
      case "naive":
        return ["naive"];
      case "ls-fixed":
        return ["tree", ...balls];
      case "ls-random":
        return [...balls, "tree"];
      case "ls-code":
        return ["code", ...balls, "tree"];
      case "schoening":
        return ["walk", "markov"];
      default:
        return [];
    }
  }

  private renderLeft(): void {
    const left = this.refs.left;
    if (!left) return;
    const api = {
      settings: this.settings,
      session: this.session,
      update: (m: (s: LearnSettings) => void) => this.update(m),
    };
    this.formulaList = buildFormulaList(this.session);
    left.replaceChildren(
      h(
        "section",
        { class: "panel" },
        h("h2", {}, t("panel.instance")),
        buildInstanceControls(api),
      ),
      h(
        "section",
        { class: "panel panel-formula" },
        h(
          "h2",
          {},
          t("panel.formula", {
            n: this.session.formula.n,
            m: this.session.formula.clauses.length,
            k: this.session.k,
          }),
        ),
        this.formulaList.el,
      ),
      h(
        "section",
        { class: "panel" },
        h("h2", {}, t("panel.solutions")),
        buildSolutions(api),
      ),
    );
  }

  private renderParams(): void {
    if (!this.refs.params || !this.isAlgo()) return;
    const algo = this.settings.tab as AlgoId;
    const items = buildParams(algo, {
      settings: this.settings,
      session: this.session,
      update: this.update,
    });
    if (algo === "ls-fixed" || algo === "ls-random" || algo === "ls-code") {
      items.push(
        toggle({
          label: t("param.showBalls"),
          tip: t("param.showBalls.tip"),
          value: this.settings.showBalls,
          onChange: (v) => {
            this.settings.showBalls = v;
            this.render();
          },
        }),
      );
    }
    this.refs.params.replaceChildren(...items);
  }

  private renderPseudocode(): void {
    if (!this.refs.code || !this.isAlgo()) return;
    const algo = this.settings.tab as AlgoId;
    const freeze =
      algo !== "naive" &&
      algo !== "schoening" &&
      this.settings.params[algo].freeze;
    const { main, sub } = pseudocode(algo, freeze);
    const block = (lines: typeof main) =>
      h(
        "ol",
        { class: "pseudo" },
        lines.map((l) =>
          h(
            "li",
            { "data-line": l.id, style: `--indent:${l.indent}` },
            h("span", { class: "ln" }, l.id),
            h("code", {}, l.text),
          ),
        ),
      );
    this.refs.code.replaceChildren(block(main), sub ? block(sub) : "");
  }

  /** Renders everything that depends on the current event index. */
  private show(): void {
    if (!this.isAlgo()) return;
    const { session } = this;
    const entry = session.trace[this.index];
    const ctx: ViewCtx = {
      session,
      settings: this.settings,
      index: this.index,
      prevIndex: this.prevIndex,
      entry,
    };

    if (this.refs.derived)
      this.refs.derived.textContent = derivedText(
        this.settings.tab as AlgoId,
        this.settings,
        session.formula.n,
        session.k,
      );
    if (this.refs.strip) renderStrip(this.refs.strip, ctx);
    const v = this.refs.views;
    if (v.naive) renderNaiveGrid(v.naive, ctx);
    if (v.tree) renderTree(v.tree, ctx);
    if (v.balls)
      renderBalls(v.balls, ctx, (view) => {
        this.settings.ballView = view;
        this.show();
      });
    if (v.code) renderCode(v.code, ctx);
    if (v.walk) renderWalk(v.walk, ctx);
    if (v.markov) renderMarkov(v.markov, ctx);
    this.formulaList?.update(entry?.s.alpha ?? null, entry?.s.clause ?? -1);
    this.renderNarration();
    this.renderVars(ctx);
    this.renderLog();
    this.code();
    this.syncTransport();
    this.prevIndex = this.index;
  }

  private code(): void {
    const line = this.session.trace[this.index]?.s.line ?? "";
    this.refs.code
      ?.querySelectorAll("li")
      .forEach((li) => li.classList.toggle("active", li.dataset.line === line));
  }

  private renderNarration(): void {
    const el = this.refs.narration;
    if (!el) return;
    const nar = narrate(this.session, this.index);
    el.className = `narration tone-${nar.tone}`;
    el.replaceChildren(
      h(
        "p",
        { class: "nar-step" },
        t("nar.step", { i: this.index + 1, total: this.session.trace.length }),
      ),
      h("p", { class: "nar-text" }, nar.text),
      nar.why
        ? h(
            "p",
            { class: "nar-why" },
            h("span", { class: "nar-why-label" }, t("nar.why")),
            nar.why,
          )
        : "",
    );
  }

  private renderVars(ctx: ViewCtx): void {
    const el = this.refs.vars;
    if (!el) return;
    const { session, entry } = ctx;
    const s = entry?.s;
    const algo = session.algo;
    const a0 = session.alpha0;
    const rows: [string, string, Key][] = [];
    if (s) {
      rows.push(["α", s.alpha, "var.alpha"]);
      rows.push(["α₀", a0 ?? "–", "var.alpha0"]);
      rows.push([
        "d(α, α₀)",
        a0 ? String(hammingStr(s.alpha, a0)) : "–",
        "var.d",
      ]);
      const ds = nearestSolutionDistance(
        parseInt(s.alpha, 2),
        session.solutions,
      );
      rows.push(["d*(α)", ds < 0 ? "–" : String(ds), "var.dstar"]);
      if (algo !== "naive" && algo !== "schoening") {
        rows.push(["p", s.p === null ? "–" : String(s.p), "var.p"]);
        rows.push([t("var.depth.label"), String(s.depth), "var.depth"]);
        const total = session.starts.length
          ? (session.trace[session.starts[0].first].ev as { total: number })
              .total
          : 0;
        rows.push([
          t("var.start.label"),
          s.start >= 0 ? `${s.start + 1} / ${fmtInt(total)}` : "–",
          "var.start",
        ]);
      }
      if (algo === "schoening") {
        const total = session.starts.length
          ? (session.trace[session.starts[0].first].ev as { total: number })
              .total
          : 0;
        rows.push([
          t("var.run.label"),
          s.start >= 0 ? `${s.start + 1} / ${fmtInt(total)}` : "–",
          "var.run",
        ]);
        rows.push([
          t("var.step.label"),
          s.step >= 0 ? String(s.step + 1) : "–",
          "var.step",
        ]);
        rows.push(["j", s.j === null ? "–" : String(s.j), "var.j"]);
      }
      rows.push([t("var.evals.label"), fmtInt(s.evals), "var.evals"]);
      rows.push([t("var.flips.label"), fmtInt(s.flips), "var.flips"]);
    }
    el.replaceChildren(
      ...rows.map(([k, v, tip]) =>
        h(
          "div",
          { class: "var-row", "data-tip": t(tip) },
          h("dt", {}, k),
          h("dd", { class: "mono" }, v),
        ),
      ),
    );
  }

  private renderLog(): void {
    const el = this.refs.log;
    if (!el) return;
    const from = Math.max(0, this.index - LOG_WINDOW + 1);
    const items: HTMLElement[] = [];
    for (let i = from; i <= this.index && i < this.session.trace.length; i++) {
      const ev = this.session.trace[i].ev;
      items.push(
        h(
          "li",
          {
            class: `log-item ev-${ev.type}${i === this.index ? " current" : ""}`,
            value: String(i + 1),
          },
          h(
            "button",
            { type: "button", onclick: () => this.go(i) },
            logLine(this.session, i),
          ),
        ),
      );
    }
    el.replaceChildren(...items);
    el.scrollTop = el.scrollHeight;
  }

  private transport(): HTMLElement {
    const btn = (
      name: "reset" | "back" | "forward" | "end",
      label: Key,
      fn: () => void,
    ) =>
      h(
        "button",
        {
          type: "button",
          class: "btn btn-icon",
          "aria-label": t(label),
          "data-tip": t(label),
          onclick: fn,
        },
        icon(name),
      );
    this.refs.playBtn = h("button", {
      type: "button",
      class: "btn btn-play",
      onclick: () => this.togglePlay(),
    });
    this.refs.counter = h("span", { class: "counter", "aria-live": "off" });
    this.refs.scrubber = h("input", {
      type: "range",
      min: 0,
      max: Math.max(0, this.session.trace.length - 1),
      value: "0",
      class: "scrubber",
      "aria-label": t("tr.scrub"),
      oninput: () => this.go(Number(this.refs.scrubber!.value)),
    });
    const speed = h(
      "select",
      {
        class: "speed",
        "aria-label": t("tr.speed"),
        "data-tip": t("tr.speed"),
        onchange: (e: Event) => {
          this.speedIdx = Number((e.target as HTMLSelectElement).value);
          if (this.timer !== null) {
            this.stop();
            this.play();
          }
        },
      },
      SPEEDS.map((sp, i) =>
        h(
          "option",
          { value: String(i), selected: i === this.speedIdx },
          t("tr.perSec", { n: sp }),
        ),
      ),
    );
    return h(
      "div",
      { class: "transport", role: "toolbar", "aria-label": t("tr.aria") },
      h(
        "div",
        { class: "tr-buttons" },
        btn("reset", "tr.reset", () => this.go(0)),
        btn("back", "tr.back", () => this.go(this.index - 1)),
        this.refs.playBtn,
        btn("forward", "tr.forward", () => this.go(this.index + 1)),
        btn("end", "tr.end", () => this.go(this.session.trace.length - 1)),
      ),
      this.refs.scrubber,
      this.refs.counter,
      speed,
      h("span", { class: "tr-keys" }, t("tr.keys")),
    );
  }

  private syncTransport(): void {
    const total = this.session.trace.length;
    if (this.refs.scrubber) {
      this.refs.scrubber.max = String(Math.max(0, total - 1));
      this.refs.scrubber.value = String(this.index);
    }
    if (this.refs.counter)
      this.refs.counter.textContent = t("tr.counter", {
        i: this.index + 1,
        total,
      });
    const playing = this.timer !== null;
    if (this.refs.playBtn) {
      this.refs.playBtn.replaceChildren(
        icon(playing ? "pause" : "play"),
        playing ? t("tr.pause") : t("tr.play"),
      );
      this.refs.playBtn.setAttribute("aria-pressed", String(playing));
    }
  }

  go(i: number): void {
    const clamped = Math.max(0, Math.min(this.session.trace.length - 1, i));
    if (clamped === this.index && this.prevIndex === this.index) return;
    this.index = clamped;
    this.show();
  }

  private play(): void {
    if (this.index >= this.session.trace.length - 1) this.go(0);
    this.timer = window.setInterval(() => {
      if (this.index >= this.session.trace.length - 1) {
        this.stop();
        this.syncTransport();
        return;
      }
      this.go(this.index + 1);
    }, 1000 / SPEEDS[this.speedIdx]);
    this.syncTransport();
  }

  stop(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }

  togglePlay(): void {
    if (this.timer !== null) {
      this.stop();
      this.syncTransport();
    } else this.play();
  }

  /** Keyboard shortcuts while the learning page is visible. */
  handleKey(e: KeyboardEvent): void {
    if (!this.isAlgo()) return;
    const target = e.target as HTMLElement;
    if (
      target.closest(
        'input, select, textarea, [contenteditable], [role="radiogroup"]',
      )
    )
      return;
    const k = e.key;
    if (k === "ArrowRight") this.go(this.index + 1);
    else if (k === "ArrowLeft") this.go(this.index - 1);
    else if (k === " " && !target.closest("button")) this.togglePlay();
    else if (k === "Home") this.go(0);
    else if (k === "End") this.go(this.session.trace.length - 1);
    else return;
    e.preventDefault();
  }

  get currentTab(): LearnTab {
    return this.settings.tab;
  }
}
