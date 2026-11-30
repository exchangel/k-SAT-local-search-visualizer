import { s } from "./dom";

const PATHS = {
  reset: "M4 4h3v16H4zM20 5l-11 7 11 7z",
  back: "M17 5l-9 7 9 7z",
  forward: "M7 5l9 7-9 7z",
  play: "M7 4l13 8-13 8z",
  pause: "M7 4h4v16H7zM14 4h4v16h-4z",
  end: "M17 4h3v16h-3zM4 5l11 7-11 7z",
  help: "M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zM9.2 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4.5M12 17.5v.5",
  close: "M6 6l12 12M18 6L6 18",
  dice: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01",
  stop: "M6 6h12v12H6z",
  flask:
    "M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9",
} as const;

export type IconName = keyof typeof PATHS;

const FILLED: IconName[] = [
  "back",
  "forward",
  "play",
  "pause",
  "stop",
  "reset",
  "end",
];

export function icon(name: IconName): SVGSVGElement {
  const filled = FILLED.includes(name);
  return s(
    "svg",
    {
      class: "icon",
      viewBox: "0 0 24 24",
      "aria-hidden": "true",
      width: 18,
      height: 18,
    },
    s("path", {
      d: PATHS[name],
      fill: filled ? "currentColor" : "none",
      stroke: "currentColor",
      "stroke-width": filled ? 1.2 : 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
  );
}
