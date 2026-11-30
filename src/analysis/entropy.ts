/** Binary entropy h(δ) = −δ log₂ δ − (1−δ) log₂(1−δ); |H_{δn}| = 2^{h(δ)n} up to polynomial factors. */
export function h(delta: number): number {
  if (delta <= 0 || delta >= 1) return 0;
  return -delta * Math.log2(delta) - (1 - delta) * Math.log2(1 - delta);
}

/** Base of 5.2: 2^{1−h(δ)} · k^δ (random starts × cost of one localsearch). */
export const base52 = (k: number, delta: number): number =>
  2 ** (1 - h(delta)) * k ** delta;

/** The minimizing radius of 5.2 and its base 2k/(k+1). */
export const bestDelta = (k: number): number => 1 / (k + 1);
export const bestBase52 = (k: number): number => (2 * k) / (k + 1);

/** Base of Schöning's walk: 2(1 − 1/k). */
export const base54 = (k: number): number => 2 * (1 - 1 / k);

/** Base of 5.1: k^{n/2} → √k. */
export const base51 = (k: number): number => Math.sqrt(k);
