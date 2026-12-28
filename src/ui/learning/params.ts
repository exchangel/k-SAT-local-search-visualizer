import type { AlgoId } from "../../algorithms";
import { codePlan } from "../../algorithms/coveringCode";
import { lsRandomRadius, lsRandomStarts } from "../../algorithms/lsRandom";
import { schoeningRuns } from "../../algorithms/schoening";
import type { ClauseChoice } from "../../algorithms/types";
import { ballSize, treeSize } from "../../core/hamming";
import { t } from "../../i18n";
import { numberInput, segmented, slider, toggle } from "../components/controls";
import { fmtInt, fmtNum, h } from "../components/dom";
import { icon } from "../components/icons";
import type { LearnSettings, Session } from "./session";

export interface ParamsApi {
  settings: LearnSettings;
  session: Session;
  /** applies a mutation to the settings and recomputes the run. */
  update: (mutate: (s: LearnSettings) => void, rebuildParams?: boolean) => void;
}

const choiceOptions = (withShortest: boolean) => [
  {
    value: "first" as ClauseChoice,
    label: t("param.choice.first"),
    tip: t("param.choice.first.tip"),
  },
  ...(withShortest
    ? [
        {
          value: "shortest" as ClauseChoice,
          label: t("param.choice.shortest"),
          tip: t("param.choice.shortest.tip"),
        },
      ]
    : []),
  {
    value: "random" as ClauseChoice,
    label: t("param.choice.random"),
    tip: t("param.choice.random.tip"),
  },
];

function seedControl(api: ParamsApi): HTMLElement {
  return h(
    "div",
    { class: "ctl-row" },
    numberInput({
      label: t("param.algoSeed"),
      tip: t("param.algoSeed.tip"),
      value: api.settings.algoSeed,
      min: 0,
      max: 999999,
      width: "6.5em",
      onChange: (v) => api.update((s) => (s.algoSeed = v ?? 1)),
    }),
    h(
      "button",
      {
        type: "button",
        class: "btn ghost small btn-icon",
        "aria-label": t("param.reroll"),
        "data-tip": t("param.reroll"),
        onclick: () =>
          api.update(
            (s) => (s.algoSeed = Math.floor(Math.random() * 999999)),
            true,
          ),
      },
      icon("dice"),
    ),
  );
}

/** algorithm-specific controls shown above the views. */
export function buildParams(algo: AlgoId, api: ParamsApi): HTMLElement[] {
  const { settings, session } = api;
  const n = session.formula.n;
  const P = settings.params;
  const out: HTMLElement[] = [];

  const lsCommon = (id: "ls-fixed" | "ls-random" | "ls-code") => [
    segmented({
      label: t("param.choice"),
      tip: t("param.choice.tip"),
      value: P[id].choice,
      options: choiceOptions(true),
      onChange: (v) => api.update((s) => (s.params[id].choice = v)),
    }),
    toggle({
      label: t("param.freeze"),
      tip: t("param.freeze.tip"),
      value: P[id].freeze,
      onChange: (v) => api.update((s) => (s.params[id].freeze = v)),
    }),
  ];

  switch (algo) {
    case "naive":
      out.push(
        segmented({
          label: t("param.order"),
          tip: t("param.order.tip"),
          value: P.naive.order,
          options: [
            {
              value: "lex",
              label: t("param.order.lex"),
              tip: t("param.order.lex.tip"),
            },
            {
              value: "gray",
              label: t("param.order.gray"),
              tip: t("param.order.gray.tip"),
            },
            {
              value: "random",
              label: t("param.order.random"),
              tip: t("param.order.random.tip"),
            },
          ],
          onChange: (v) => api.update((s) => (s.params.naive.order = v), true),
        }),
      );
      if (P.naive.order === "random") out.push(seedControl(api));
      break;

    case "ls-fixed": {
      const p = P["ls-fixed"].p ?? Math.floor(n / 2);
      out.push(
        slider({
          label: t("param.p"),
          tip: t("param.p.tip"),
          min: 0,
          max: n,
          value: p,
          format: (v) =>
            v === Math.floor(n / 2) ? `${v} (= ⌊n/2⌋)` : String(v),
          onInput: (v) =>
            api.update(
              (s) =>
                (s.params["ls-fixed"].p = v === Math.floor(n / 2) ? null : v),
            ),
        }),
        ...lsCommon("ls-fixed"),
      );
      if (P["ls-fixed"].choice === "random") out.push(seedControl(api));
      break;
    }

    case "ls-random": {
      const pr = P["ls-random"];
      out.push(
        slider({
          label: "δ",
          tip: t("param.delta.tip"),
          min: 0.05,
          max: 0.5,
          step: 0.01,
          value: pr.delta,
          format: (v) => `${v.toFixed(2)} → p = ${lsRandomRadius(n, v)}`,
          onInput: (v) => api.update((s) => (s.params["ls-random"].delta = v)),
        }),
        slider({
          label: "c",
          tip: t("param.c.random.tip"),
          min: 0.5,
          max: 20,
          step: 0.5,
          value: pr.c,
          onInput: (v) => api.update((s) => (s.params["ls-random"].c = v)),
        }),
        numberInput({
          label: t("param.t"),
          tip: t("param.t.tip"),
          value: pr.t,
          min: 1,
          max: 2000,
          placeholder: t("param.auto"),
          width: "6.5em",
          onChange: (v) => api.update((s) => (s.params["ls-random"].t = v)),
        }),
        ...lsCommon("ls-random"),
        seedControl(api),
      );
      break;
    }

    case "ls-code": {
      const pc = P["ls-code"];
      const presets: [number, number][] = [
        [4, 1],
        [8, 2],
        [12, 3],
      ];
      const cur = presets.findIndex(([a, b]) => a === pc.n0 && b === pc.R);
      out.push(
        segmented({
          label: t("param.code.preset"),
          tip: t("param.code.preset.tip"),
          value: cur >= 0 ? String(cur) : "custom",
          options: [
            ...presets.map(([a, b], i) => ({
              value: String(i),
              label: `(${a}, ${b})`,
            })),
            ...(cur < 0 ? [{ value: "custom", label: t("param.custom") }] : []),
          ],
          onChange: (v) =>
            api.update((s) => {
              const [a, b] = presets[Number(v)];
              s.params["ls-code"].n0 = a;
              s.params["ls-code"].R = b;
            }, true),
        }),
        numberInput({
          label: "n₀",
          tip: t("param.n0.tip"),
          value: pc.n0,
          min: 2,
          max: 12,
          width: "4.5em",
          onChange: (v) =>
            api.update((s) => {
              s.params["ls-code"].n0 = v ?? 4;
              s.params["ls-code"].R = Math.min(
                s.params["ls-code"].R,
                s.params["ls-code"].n0,
              );
            }, true),
        }),
        numberInput({
          label: "R",
          tip: t("param.R.tip"),
          value: pc.R,
          min: 0,
          max: pc.n0,
          width: "4.5em",
          onChange: (v) =>
            api.update((s) => (s.params["ls-code"].R = v ?? 1), true),
        }),
        ...lsCommon("ls-code"),
      );
      if (pc.choice === "random") out.push(seedControl(api));
      break;
    }

    case "schoening": {
      const ps = P.schoening;
      out.push(
        segmented({
          label: t("param.L"),
          tip: t("param.L.tip"),
          value: String(ps.lengthFactor) as "1" | "3",
          options: [
            { value: "1", label: `L = n = ${n}`, tip: t("param.L.book") },
            { value: "3", label: `L = 3n = ${3 * n}`, tip: t("param.L.paper") },
          ],
          onChange: (v) =>
            api.update(
              (s) => (s.params.schoening.lengthFactor = v === "3" ? 3 : 1),
              true,
            ),
        }),
        slider({
          label: "c",
          tip: t("param.c.walk.tip"),
          min: 0.5,
          max: 20,
          step: 0.5,
          value: ps.c,
          onInput: (v) => api.update((s) => (s.params.schoening.c = v)),
        }),
        numberInput({
          label: t("param.t"),
          tip: t("param.t.tip"),
          value: ps.t,
          min: 1,
          max: 2000,
          placeholder: t("param.auto"),
          width: "6.5em",
          onChange: (v) => api.update((s) => (s.params.schoening.t = v)),
        }),
        segmented({
          label: t("param.choice"),
          tip: t("param.choice.walk.tip"),
          value: ps.choice,
          options: choiceOptions(false) as {
            value: "first" | "random";
            label: string;
            tip: string;
          }[],
          onChange: (v) => api.update((s) => (s.params.schoening.choice = v)),
        }),
        toggle({
          label: t("param.startD"),
          tip: t("param.startD.tip"),
          value: ps.startDistance !== null,
          onChange: (v) =>
            api.update(
              (s) =>
                (s.params.schoening.startDistance = v ? Math.min(2, n) : null),
              true,
            ),
        }),
      );
      if (ps.startDistance !== null)
        out.push(
          slider({
            label: "d",
            tip: t("param.d.tip"),
            min: 0,
            max: n,
            value: ps.startDistance,
            onInput: (v) =>
              api.update((s) => (s.params.schoening.startDistance = v)),
          }),
        );
      out.push(seedControl(api));
      break;
    }
  }
  return out;
}

/** one line of derived quantities (p, t, error bound) under the controls; refreshed after every change. */
export function derivedText(
  algo: AlgoId,
  settings: LearnSettings,
  n: number,
  k: number,
): string {
  const P = settings.params;
  switch (algo) {
    case "naive":
      return t("param.naive.derived", { total: fmtInt(2 ** n) });
    case "ls-fixed": {
      const p = P["ls-fixed"].p ?? Math.floor(n / 2);
      return t("param.fixed.derived", {
        p,
        max: fmtInt(2 * treeSize(k, p)),
        cover:
          p >= Math.floor(n / 2)
            ? t("param.fixed.cover")
            : t("param.fixed.nocover"),
      });
    }
    case "ls-random": {
      const pr = P["ls-random"];
      const p = lsRandomRadius(n, pr.delta);
      return t("param.random.derived", {
        p,
        size: fmtInt(ballSize(n, p)),
        t: fmtInt(lsRandomStarts(n, pr)),
        err: fmtNum(Math.exp(-pr.c), 2),
      });
    }
    case "ls-code": {
      const plan = codePlan(n, P["ls-code"].n0, P["ls-code"].R);
      return t("param.code.derived", {
        size: fmtInt(plan.size),
        p: plan.p,
        max: fmtInt(plan.size * treeSize(k, plan.p)),
      });
    }
    case "schoening": {
      const ps = P.schoening;
      return t("param.walk.derived", {
        t: fmtInt(schoeningRuns(n, k, ps)),
        base: (2 * (1 - 1 / k)).toFixed(3),
        L: ps.lengthFactor * n,
      });
    }
  }
}
