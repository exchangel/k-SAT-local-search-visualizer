import { de } from "./de";
import { en } from "./en";

export type Key = keyof typeof de;
export type Lang = "de" | "en";

const DICTS: Record<Lang, Record<Key, string>> = { de, en };
const STORAGE_KEY = "ksat-lang";

function loadLang(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "en" ? "en" : "de";
  } catch {
    return "de";
  }
}

let lang: Lang = loadLang();
const listeners: (() => void)[] = [];

export const getLang = (): Lang => lang;

export function setLang(l: Lang): void {
  lang = l;
  try {
    localStorage.setItem(STORAGE_KEY, l);
  } catch {
    // storage may be blocked (private window); the choice then lasts for this session only.
  }
  document.documentElement.lang = l;
  listeners.forEach((f) => f());
}

export const onLangChange = (f: () => void): void => {
  listeners.push(f);
};

/** looks up a string and fills {placeholders}. */
export function t(key: Key, params?: Record<string, string | number>): string {
  let s = DICTS[lang][key];
  if (params)
    for (const [k, v] of Object.entries(params))
      s = s.split(`{${k}}`).join(String(v));
  return s;
}
