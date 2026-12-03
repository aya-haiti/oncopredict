/**
 * LIME tabulaire (Ribeiro et al., 2016) — réimplémentation de
 * lime.lime_tabular.LimeTabularExplainer avec ses réglages par défaut :
 * discrétisation en quartiles (calculés sur le jeu d'entraînement),
 * 5 000 perturbations, noyau exponentiel de largeur 0,75·√p,
 * sélection « highest_weights » puis régression ridge (α = 1).
 */
import { mulberry32, gaussian, choice } from './rng';
import { weightedRidge } from './linalg';

export interface LimeStats {
  quartiles: number[][]; binMeans: number[][]; binStds: number[][];
  binMins: number[][]; binMaxs: number[][]; binFreqs: number[][];
}
export interface LimeTerm { feature: number; bin: number; weight: number; }
export interface LimeResult { terms: LimeTerm[]; intercept: number; localPred: number; score: number; fx: number; }

// Fonction de répartition normale et inverse (Acklam)
function normCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp(-z * z / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}
function normInv(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
  if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  const q = p - 0.5, r = q * q;
  return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}

export function discretize(stats: LimeStats, j: number, v: number): number {
  // np.searchsorted(quartiles, v) (côté gauche)
  const q = stats.quartiles[j];
  let i = 0;
  while (i < q.length && q[i] < v) i++;
  return i;
}

export function lime(
  f: (x: Float64Array) => number,
  x: number[],
  stats: LimeStats,
  opts: { numSamples?: number; numFeatures?: number; seed?: number } = {},
): LimeResult {
  const P = x.length;
  const N = opts.numSamples ?? 5000;
  const nf = opts.numFeatures ?? 10;
  const rand = mulberry32(opts.seed ?? 7);
  const gauss = gaussian(rand);
  const first = x.map((v, j) => discretize(stats, j, v));

  const data: number[][] = [];
  const labels: number[] = [];
  const row = new Float64Array(P);
  for (let i = 0; i < N; i++) {
    const bin = new Array<number>(P);
    if (i === 0) {
      data.push(new Array(P).fill(1));
      labels.push(f(Float64Array.from(x)));
      continue;
    }
    for (let j = 0; j < P; j++) {
      const bj = choice(rand, stats.binFreqs[j]);
      bin[j] = bj === first[j] ? 1 : 0;
      const mu = stats.binMeans[j][bj], sd = stats.binStds[j][bj];
      const lo = stats.binMins[j][bj], hi = stats.binMaxs[j][bj];
      if (lo === hi) { row[j] = lo; continue; }
      const a = normCdf((lo - mu) / sd), b = normCdf((hi - mu) / sd);
      let z: number;
      if (b - a > 1e-6) z = normInv(a + rand() * (b - a));
      else { do { z = gauss(); } while (mu + sd * z < lo || mu + sd * z > hi); }
      row[j] = Math.min(hi, Math.max(lo, mu + sd * z));
    }
    data.push(bin);
    labels.push(f(row));
  }
  const width = Math.sqrt(P) * 0.75;
  const weights = data.map((d) => {
    let mis = 0;
    for (let j = 0; j < P; j++) if (d[j] !== 1) mis++;
    return Math.sqrt(Math.exp(-mis / (width * width)));
  });
  // Sélection « highest_weights » (nf > 6 en mode auto)
  let used: number[];
  if (nf >= P) used = Array.from({ length: P }, (_, j) => j);
  else {
    const sel = weightedRidge(data, labels, weights, 0.01);
    used = sel.coef.map((c, j) => [j, Math.abs(c)] as const).sort((p1, p2) => p2[1] - p1[1]).slice(0, nf).map((p) => p[0]);
  }
  const Xs = data.map((d) => used.map((j) => d[j]));
  const fit = weightedRidge(Xs, labels, weights, 1);
  const terms = used.map((j, i) => ({ feature: j, bin: first[j], weight: fit.coef[i] }))
    .sort((t1, t2) => Math.abs(t2.weight) - Math.abs(t1.weight));
  const localPred = fit.intercept + fit.coef.reduce((s, c) => s + c, 0);
  return { terms, intercept: fit.intercept, localPred, score: fit.r2, fx: labels[0] };
}
