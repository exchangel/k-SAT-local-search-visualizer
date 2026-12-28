import type { Key } from "../../i18n";
import { t } from "../../i18n";
import { defaultParams } from "../../algorithms";
import { h, richText } from "../components/dom";
import { icon } from "../components/icons";
import type { LearnSettings, LearnTab } from "../learning/session";

export type HelpTopic = LearnTab | "start" | "compare";

type Section = [heading: Key, body: Key];

const ALGO_SECTIONS = (id: string): Section[] =>
  (["what", "controls", "visuals", "experiment", "result"] as const).map(
    (part) => [`help.h.${part}` as Key, `help.${id}.${part}` as Key],
  );

const SECTIONS: Record<HelpTopic, Section[]> = {
  start: [
    ["help.h.idea", "help.start.idea"],
    ["help.h.layout", "help.start.layout"],
    ["help.h.keys", "help.start.keys"],
    ["help.h.path", "help.start.path"],
  ],
  naive: ALGO_SECTIONS("naive"),
  "ls-fixed": ALGO_SECTIONS("fixed"),
  "ls-random": ALGO_SECTIONS("random"),
  "ls-code": ALGO_SECTIONS("code"),
  schoening: ALGO_SECTIONS("walk"),
  theory: [
    ["help.h.idea", "help.theory.what"],
    ["help.h.visuals", "help.theory.visuals"],
    ["help.h.experiment", "help.theory.experiment"],
  ],
  compare: [
    ["help.h.idea", "help.compare.what"],
    ["help.h.controls", "help.compare.controls"],
    ["help.h.visuals", "help.compare.visuals"],
    ["help.h.experiment", "help.compare.experiment"],
    ["help.h.caveats", "help.compare.caveats"],
  ],
};

const TITLES: Record<HelpTopic, Key> = {
  start: "help.start.title",
  naive: "algo.naive",
  "ls-fixed": "algo.ls-fixed",
  "ls-random": "algo.ls-random",
  "ls-code": "algo.ls-code",
  schoening: "algo.schoening",
  theory: "algo.theory",
  compare: "mode.compare",
};

/** settings for the "load experiment" button of each algorithm's help. */
export const EXPERIMENTS: Partial<
  Record<HelpTopic, (s: LearnSettings) => void>
> = {
  naive: (s) => {
    s.tab = "naive";
    s.instance = { ...s.instance, type: "example" };
    s.params.naive = { order: "gray" };
  },
  "ls-fixed": (s) => {
    s.tab = "ls-fixed";
    s.instance = {
      ...s.instance,
      type: "planted",
      n: 6,
      k: 3,
      m: 22,
      seed: 7,
      alpha0: "011010",
    };
    s.params["ls-fixed"] = { p: 1, choice: "first", freeze: false };
  },
  "ls-random": (s) => {
    s.tab = "ls-random";
    s.instance = {
      ...s.instance,
      type: "planted",
      n: 8,
      k: 3,
      m: 30,
      seed: 3,
      alpha0: "10110100",
    };
    s.params["ls-random"] = {
      ...defaultParams()["ls-random"],
      delta: 0.25,
      c: 1,
    };
    s.algoSeed = 4;
  },
  "ls-code": (s) => {
    s.tab = "ls-code";
    s.instance = { ...s.instance, type: "unsat", n: 8, k: 3, m: 24, seed: 2 };
    s.params["ls-code"] = { n0: 4, R: 1, choice: "first", freeze: false };
  },
  schoening: (s) => {
    s.tab = "schoening";
    s.instance = {
      ...s.instance,
      type: "planted",
      n: 8,
      k: 3,
      m: 30,
      seed: 5,
      alpha0: "01100110",
    };
    s.params.schoening = {
      lengthFactor: 1,
      c: 2,
      t: null,
      choice: "random",
      startDistance: 2,
    };
    s.algoSeed = 3;
  },
};

let drawer: HTMLElement | null = null;
let lastFocus: HTMLElement | null = null;

export function closeHelp(): void {
  if (!drawer) return;
  drawer.remove();
  drawer = null;
  lastFocus?.focus();
}

/** opens the help drawer for a topic. `onExperiment` loads the suggested first experiment. */
export function openHelp(topic: HelpTopic, onExperiment?: () => void): void {
  closeHelp();
  lastFocus = document.activeElement as HTMLElement | null;
  const closeBtn = h(
    "button",
    {
      type: "button",
      class: "btn ghost small btn-icon",
      "aria-label": t("help.close"),
      onclick: closeHelp,
    },
    icon("close"),
  );
  const body = h("div", { class: "help-body" });
  for (const [hk, bk] of SECTIONS[topic]) {
    const sec = h("section", {}, h("h3", {}, t(hk)), richText(t(bk)));
    if (bk.endsWith(".experiment") && onExperiment && EXPERIMENTS[topic]) {
      sec.append(
        h(
          "button",
          {
            type: "button",
            class: "btn small",
            onclick: () => {
              onExperiment();
              closeHelp();
            },
          },
          icon("flask"),
          t("help.loadExperiment"),
        ),
      );
    }
    body.append(sec);
  }
  drawer = h(
    "div",
    {
      class: "help-layer",
      onclick: (e: Event) => e.target === drawer && closeHelp(),
    },
    h(
      "aside",
      {
        class: "help-drawer",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "help-title",
      },
      h(
        "header",
        { class: "help-head" },
        h(
          "div",
          {},
          h("p", { class: "help-kicker" }, t("help.kicker")),
          h("h2", { id: "help-title" }, t(TITLES[topic])),
        ),
        closeBtn,
      ),
      body,
    ),
  );
  document.body.append(drawer);
  closeBtn.focus();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && drawer) closeHelp();
});
