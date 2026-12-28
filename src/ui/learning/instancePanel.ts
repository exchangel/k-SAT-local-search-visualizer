import { indexToBits, bitsToString } from "../../core/assignment";
import { literalTrue } from "../../core/formula";
import { t } from "../../i18n";
import {
  button,
  numberInput,
  select,
  slider,
  textInput,
} from "../components/controls";
import { h, sub } from "../components/dom";
import { icon } from "../components/icons";
import {
  LEARN_MAX_N,
  type InstanceType,
  type LearnSettings,
  type Session,
} from "./session";

export interface InstanceApi {
  settings: LearnSettings;
  session: Session;
  update: (mutate: (s: LearnSettings) => void) => void;
}

/** instance controls: type, n, k, m, seed, α₀ and manual input. */
export function buildInstanceControls(api: InstanceApi): HTMLElement {
  const inst = api.settings.instance;
  const set = (mutate: (s: LearnSettings) => void) =>
    api.update((s) => {
      mutate(s);
      s.target = null;
    });
  const box = h("div", { class: "instance" });
  box.append(
    select<InstanceType>({
      label: t("inst.type"),
      tip: t("inst.type.tip"),
      value: inst.type,
      options: [
        { value: "example", label: t("inst.example") },
        { value: "planted", label: t("inst.planted") },
        { value: "random", label: t("inst.random") },
        { value: "unsat", label: t("inst.unsat") },
        { value: "manual", label: t("inst.manual") },
      ],
      onChange: (v) => set((s) => (s.instance.type = v)),
    }),
    h("p", { class: "inst-note" }, t(`inst.${inst.type}.note`)),
  );

  if (
    inst.type === "random" ||
    inst.type === "planted" ||
    inst.type === "unsat"
  ) {
    const n = Math.max(inst.k, Math.min(LEARN_MAX_N, inst.n));
    box.append(
      slider({
        label: "n",
        tip: t("inst.n.tip"),
        min: Math.max(3, inst.k),
        max: LEARN_MAX_N,
        value: n,
        onInput: (v) =>
          set((s) => {
            s.instance.n = v;
            if (
              s.instance.alpha0 !== "random" &&
              s.instance.alpha0.length !== v
            )
              s.instance.alpha0 = "random";
            s.params["ls-fixed"].p = null;
            if (s.params.schoening.startDistance !== null)
              s.params.schoening.startDistance = Math.min(
                s.params.schoening.startDistance,
                v,
              );
          }),
      }),
      h(
        "div",
        { class: "ctl-row" },
        select<"3" | "4" | "5">({
          label: "k",
          tip: t("inst.k.tip"),
          value: String(inst.k) as "3" | "4" | "5",
          options: [
            { value: "3", label: "3" },
            { value: "4", label: "4" },
            { value: "5", label: "5" },
          ],
          onChange: (v) =>
            set((s) => {
              s.instance.k = Number(v);
              s.instance.n = Math.max(s.instance.n, s.instance.k);
            }),
        }),
        numberInput({
          label: t("inst.seed"),
          tip: t("inst.seed.tip"),
          value: inst.seed,
          min: 0,
          max: 999999,
          width: "6em",
          onChange: (v) => set((s) => (s.instance.seed = v ?? 1)),
        }),
        h(
          "button",
          {
            type: "button",
            class: "btn ghost small btn-icon",
            "aria-label": t("inst.reroll"),
            "data-tip": t("inst.reroll"),
            onclick: () =>
              set(
                (s) => (s.instance.seed = Math.floor(Math.random() * 999999)),
              ),
          },
          icon("dice"),
        ),
      ),
      slider({
        label: t("inst.m"),
        tip: t("inst.m.tip"),
        min: inst.type === "unsat" ? 2 ** inst.k : 1,
        max: 64,
        value: Math.max(inst.m, inst.type === "unsat" ? 2 ** inst.k : 1),
        format: (v) => `${v} (m/n = ${(v / n).toFixed(2)})`,
        onInput: (v) => set((s) => (s.instance.m = v)),
      }),
    );
  }
  if (inst.type === "planted") {
    box.append(
      textInput({
        label: "α₀",
        tip: t("inst.alpha0.tip"),
        value: inst.alpha0,
        mono: true,
        placeholder: t("inst.alpha0.placeholder"),
        onChange: (v) =>
          set((s) => (s.instance.alpha0 = /^[01]+$/.test(v) ? v : "random")),
      }),
    );
  }
  if (inst.type === "manual") {
    const area = h(
      "textarea",
      {
        rows: 5,
        spellcheck: "false",
        class: "mono",
        "aria-label": t("inst.manual"),
      },
      inst.manual,
    );
    box.append(
      h(
        "label",
        { class: "ctl-label", "data-tip": t("inst.manual.tip") },
        t("inst.manual.label"),
      ),
      area,
      button(
        t("inst.manual.apply"),
        () => set((s) => (s.instance.manual = area.value)),
        { kind: "primary" },
      ),
    );
  }
  if (api.session.error) {
    box.append(
      h(
        "p",
        { class: "error", role: "alert" },
        t(api.session.error.key, { detail: api.session.error.detail ?? "" }),
      ),
    );
  }
  return box;
}

/** solutions and the choice of α₀ for non-planted instances. */
export function buildSolutions(api: InstanceApi): HTMLElement {
  const { session } = api;
  const n = session.formula.n;
  const sols = session.solutions.map((x) => bitsToString(indexToBits(x, n)));
  const box = h("div", { class: "solutions" });
  if (sols.length === 0) {
    box.append(h("p", { class: "sol-none" }, t("sol.none")));
    return box;
  }
  box.append(
    h(
      "p",
      { class: "sol-count" },
      t("sol.count", { c: sols.length, total: 2 ** n }),
    ),
  );
  const planted =
    api.settings.instance.type === "planted" ||
    api.settings.instance.type === "example";
  const chips = h("div", { class: "sol-chips", role: "list" });
  for (const sBits of sols.slice(0, 48)) {
    const isTarget = sBits === session.alpha0;
    chips.append(
      h(
        "button",
        {
          type: "button",
          role: "listitem",
          class: `chip mono${isTarget ? " current" : ""}`,
          "data-tip":
            planted && api.settings.instance.type === "planted"
              ? t("sol.chip.planted")
              : t("sol.chip.tip"),
          disabled: api.settings.instance.type === "planted",
          onclick: () => api.update((s) => (s.target = sBits)),
        },
        sBits,
      ),
    );
  }
  if (sols.length > 48)
    chips.append(h("span", { class: "chip more" }, `+${sols.length - 48}`));
  box.append(chips);
  return box;
}

export interface FormulaList {
  el: HTMLElement;
  update: (alpha: string | null, selected: number) => void;
}

/** clause list colored by the state under α; the selected clause is highlighted. */
export function buildFormulaList(session: Session): FormulaList {
  const f = session.formula;
  const summary = h("p", { class: "formula-summary", "aria-live": "polite" });
  const rows = f.clauses.map((c, i) => {
    const lits = c.map((l, j) => [
      j > 0 ? h("span", { class: "or" }, " ∨ ") : null,
      h("span", { class: "lit" }, `${l < 0 ? "¬" : ""}x${sub(Math.abs(l))}`),
    ]);
    return h(
      "li",
      { class: "clause" },
      h("span", { class: "clause-name" }, `K${sub(i + 1)}`),
      h("span", { class: "clause-body" }, "(", lits, ")"),
    );
  });
  const list = h("ol", { class: "clauses" }, rows);
  const el = h("div", { class: "formula" }, summary, list);
  const update = (alpha: string | null, selected: number) => {
    let falseCount = 0;
    const bits = alpha ? Array.from(alpha, Number) : null;
    f.clauses.forEach((c, i) => {
      const row = rows[i];
      const litEls = row.querySelectorAll(".lit");
      let sat = false;
      c.forEach((l, j) => {
        const tr = bits ? literalTrue(l, bits) : false;
        sat ||= tr;
        litEls[j].classList.toggle("lit-true", !!bits && tr);
      });
      if (bits && !sat) falseCount++;
      row.classList.toggle("sat", !!bits && sat);
      row.classList.toggle("unsat", !!bits && !sat);
      row.classList.toggle("picked", i === selected);
    });
    summary.textContent = bits
      ? falseCount === 0
        ? t("formula.allSat", { m: f.clauses.length })
        : t("formula.someFalse", { f: falseCount, m: f.clauses.length })
      : "";
    const picked = rows[selected];
    if (picked) {
      const box = list.getBoundingClientRect();
      const r = picked.getBoundingClientRect();
      if (r.top < box.top || r.bottom > box.bottom)
        picked.scrollIntoView({ block: "nearest" });
    }
  };
  return { el, update };
}
