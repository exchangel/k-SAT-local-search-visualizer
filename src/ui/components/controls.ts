import { h } from "./dom";

let uid = 0;
const nextId = () => `c${++uid}`;

interface Base {
  label: string;
  /** Short tooltip; repeats the key sentence from the help panel. */
  tip?: string;
}

function labelEl(id: string, o: Base, extra?: HTMLElement): HTMLElement {
  return h(
    "label",
    { class: "ctl-label", for: id, "data-tip": o.tip },
    o.label,
    extra,
  );
}

export interface SliderOpts extends Base {
  min: number;
  max: number;
  step?: number;
  value: number;
  format?: (v: number) => string;
  onInput: (v: number) => void;
}

export function slider(o: SliderOpts): HTMLElement {
  const id = nextId();
  const out = h(
    "output",
    { class: "ctl-value", for: id },
    (o.format ?? String)(o.value),
  );
  const input = h("input", {
    id,
    type: "range",
    min: o.min,
    max: o.max,
    step: o.step ?? 1,
    value: String(o.value),
    oninput: () => {
      const v = Number(input.value);
      out.textContent = (o.format ?? String)(v);
      o.onInput(v);
    },
  });
  return h(
    "div",
    { class: "ctl ctl-slider" },
    h("div", { class: "ctl-head" }, labelEl(id, o), out),
    input,
  );
}

export interface Option<T extends string> {
  value: T;
  label: string;
  tip?: string;
}

export interface SegmentedOpts<T extends string> extends Base {
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  compact?: boolean;
}

/** A row of mutually exclusive buttons (radio group). */
export function segmented<T extends string>(o: SegmentedOpts<T>): HTMLElement {
  const id = nextId();
  const group = h("div", {
    class: `seg${o.compact ? " seg-compact" : ""}`,
    role: "radiogroup",
    "aria-labelledby": id,
  });
  const buttons = o.options.map((opt) => {
    const b = h(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": String(opt.value === o.value),
        "data-tip": opt.tip,
        onclick: () => {
          buttons.forEach((x) =>
            x.setAttribute("aria-checked", String(x === b)),
          );
          o.onChange(opt.value);
        },
      },
      opt.label,
    );
    return b;
  });
  group.append(...buttons);
  return h(
    "div",
    { class: "ctl" },
    h("span", { class: "ctl-label", id, "data-tip": o.tip }, o.label),
    group,
  );
}

export interface SelectOpts<T extends string> extends Base {
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
}

export function select<T extends string>(o: SelectOpts<T>): HTMLElement {
  const id = nextId();
  const sel = h(
    "select",
    { id, onchange: () => o.onChange(sel.value as T) },
    o.options.map((opt) =>
      h(
        "option",
        { value: opt.value, selected: opt.value === o.value },
        opt.label,
      ),
    ),
  );
  return h("div", { class: "ctl" }, labelEl(id, o), sel);
}

export interface ToggleOpts extends Base {
  value: boolean;
  onChange: (v: boolean) => void;
}

export function toggle(o: ToggleOpts): HTMLElement {
  const id = nextId();
  const input = h("input", {
    id,
    type: "checkbox",
    role: "switch",
    checked: o.value,
    onchange: () => o.onChange(input.checked),
  });
  return h(
    "div",
    { class: "ctl ctl-toggle" },
    h(
      "label",
      { class: "switch", for: id, "data-tip": o.tip },
      input,
      h("span", { class: "switch-track", "aria-hidden": "true" }),
      h("span", {}, o.label),
    ),
  );
}

export interface NumberOpts extends Base {
  value: number | null;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  width?: string;
  onChange: (v: number | null) => void;
}

/** Number field; an empty field means "automatic" (null). Invalid input is ignored. */
export function numberInput(o: NumberOpts): HTMLElement {
  const id = nextId();
  const input = h("input", {
    id,
    type: "number",
    min: o.min,
    max: o.max,
    step: o.step ?? 1,
    placeholder: o.placeholder,
    value: o.value === null ? "" : String(o.value),
    style: o.width ? `width:${o.width}` : undefined,
    onchange: () => {
      if (input.value.trim() === "") return o.onChange(null);
      let v = Number(input.value);
      if (!Number.isFinite(v)) return;
      if (o.min !== undefined) v = Math.max(o.min, v);
      if (o.max !== undefined) v = Math.min(o.max, v);
      input.value = String(v);
      o.onChange(v);
    },
  });
  return h("div", { class: "ctl ctl-number" }, labelEl(id, o), input);
}

export interface TextOpts extends Base {
  value: string;
  placeholder?: string;
  mono?: boolean;
  onChange: (v: string) => void;
}

export function textInput(o: TextOpts): HTMLElement {
  const id = nextId();
  const input = h("input", {
    id,
    type: "text",
    value: o.value,
    placeholder: o.placeholder,
    spellcheck: "false",
    class: o.mono ? "mono" : undefined,
    onchange: () => o.onChange(input.value.trim()),
  });
  return h("div", { class: "ctl" }, labelEl(id, o), input);
}

export function button(
  label: string | Node,
  onClick: () => void,
  opts: {
    kind?: "primary" | "ghost" | "plain";
    tip?: string;
    aria?: string;
  } = {},
): HTMLButtonElement {
  return h(
    "button",
    {
      type: "button",
      class: `btn btn-${opts.kind ?? "plain"}`,
      onclick: onClick,
      "data-tip": opts.tip,
      "aria-label": opts.aria,
    },
    label,
  );
}
