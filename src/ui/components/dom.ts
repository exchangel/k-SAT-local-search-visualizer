export type Child = Node | string | number | null | undefined | false | Child[];
type Handler = (e: Event) => void;
export type Attrs = Record<
  string,
  string | number | boolean | Handler | null | undefined
>;

const PROPS = new Set([
  "value",
  "checked",
  "disabled",
  "selected",
  "indeterminate",
]);

function apply(el: Element, attrs: Attrs | undefined): void {
  if (!attrs) return;
  for (const [key, val] of Object.entries(attrs)) {
    if (val === null || val === undefined || val === false) continue;
    if (key.startsWith("on") && typeof val === "function") {
      el.addEventListener(key.slice(2).toLowerCase(), val);
    } else if (PROPS.has(key)) {
      (el as unknown as Record<string, unknown>)[key] = val;
    } else {
      el.setAttribute(key, val === true ? "" : String(val));
    }
  }
}

function append(el: Element, children: Child[]): void {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : String(c));
  }
}

/** Creates an HTML element. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Attrs,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  apply(el, attrs);
  append(el, children);
  return el;
}

const SVG_NS = "http://www.w3.org/2000/svg";

/** Creates an SVG element. */
export function s<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs?: Attrs,
  ...children: Child[]
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  apply(el, attrs);
  append(el, children);
  return el;
}

export function mount(parent: Element, ...children: Child[]): void {
  parent.replaceChildren();
  append(parent, children);
}

/** Minimal markup for help texts: paragraphs, "- " lists, **bold**, `code` and _italic_. */
export function richText(text: string): HTMLElement {
  const root = h("div", { class: "rich" });
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;
    if (lines.every((l) => l.startsWith("- "))) {
      root.append(
        h(
          "ul",
          {},
          lines.map((l) => h("li", {}, inline(l.slice(2)))),
        ),
      );
    } else {
      root.append(h("p", {}, inline(lines.join(" "))));
    }
  }
  return root;
}

export function inline(text: string): Child[] {
  const out: Child[] = [];
  // Bold may contain a single "*" (as in O*); italics need a non-space after the opening "_".
  const re = /(\*\*(?:[^*]|\*(?!\*))+\*\*|`[^`]+`|_[^_\s][^_]*_)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) out.push(h("strong", {}, tok.slice(2, -2)));
    else if (tok.startsWith("`")) out.push(h("code", {}, tok.slice(1, -1)));
    else out.push(h("em", {}, tok.slice(1, -1)));
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export const fmtInt = (x: number): string => {
  if (!Number.isFinite(x)) return "∞";
  if (Math.abs(x) < 1e6)
    return Math.round(x).toLocaleString("de-DE").replace(/\./g, " ");
  return fmtSci(x);
};

export const fmtSci = (x: number, digits = 2): string => {
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x)));
  const m = x / 10 ** e;
  const ms = m.toFixed(digits - 1);
  return ms === "10" || ms === "10.0"
    ? `1${digits > 1 ? "." + "0".repeat(digits - 1) : ""}·10${sup(e + 1)}`
    : `${ms}·10${sup(e)}`;
};

const SUP: Record<string, string> = {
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
export const sup = (x: number | string): string =>
  String(x).replace(/[-0-9]/g, (c) => SUP[c]);
const SUB: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
};
export const sub = (x: number | string): string =>
  String(x).replace(/[0-9]/g, (c) => SUB[c]);

export const fmtNum = (x: number, digits = 3): string => {
  if (!Number.isFinite(x)) return "–";
  if (x !== 0 && (Math.abs(x) < 1e-3 || Math.abs(x) >= 1e6))
    return fmtSci(x, digits);
  return String(Number(x.toFixed(digits)));
};
