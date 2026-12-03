const nf = (d: number) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const pct = (v: number, d = 1) => `${nf(d).format(v * 100)} %`;
export const num = (v: number, d = 2) => nf(d).format(v);
export const signed = (v: number, d = 3) => (v > 0 ? '+' : v < 0 ? '−' : '') + nf(d).format(Math.abs(v));
/** Nombre de décimales adapté à l'ordre de grandeur d'une mesure. */
export function smart(v: number): string {
  const a = Math.abs(v);
  const d = a >= 100 ? 1 : a >= 10 ? 2 : a >= 1 ? 3 : 4;
  return nf(d).format(v);
}
/** Probabilité affichée sans arrondi trompeur aux extrêmes (jamais « 100 % » ni « 0 % »). */
export function pctP(v: number, d = 1): string {
  const eps = 0.5 * 10 ** -(d + 2);
  if (v >= 1 - eps) return `> ${nf(d).format(100 - 10 ** -d)} %`;
  if (v < eps) return `< ${nf(d).format(10 ** -d)} %`;
  return pct(v, d);
}
