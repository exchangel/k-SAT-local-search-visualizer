import { defaultParams, type AllParams } from "../algorithms";
import { bestDelta } from "../analysis/entropy";
import type { CompareConfig } from "./protocol";

/** Algorithm parameters used by the comparison: book defaults, δ = 1/(k+1) for 5.2. */
export function compareParams(
  cfg: Pick<CompareConfig, "k" | "c" | "lengthFactor" | "n0" | "R">,
): AllParams {
  const p = defaultParams();
  p.naive.order = "gray";
  p["ls-random"] = {
    ...p["ls-random"],
    delta: bestDelta(cfg.k),
    c: cfg.c,
    t: null,
  };
  p["ls-code"] = { ...p["ls-code"], n0: cfg.n0, R: cfg.R };
  p.schoening = {
    ...p.schoening,
    c: cfg.c,
    t: null,
    lengthFactor: cfg.lengthFactor,
    choice: "random",
    startDistance: null,
  };
  return p;
}
