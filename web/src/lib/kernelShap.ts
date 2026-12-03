/**
 * Kernel SHAP (Lundberg & Lee, 2017) — réimplémentation fidèle de
 * shap.KernelExplainer (échantillonnage des coalitions, poids du noyau de
 * Shapley, régression pondérée contrainte, sans régularisation L1).
 */
import { mulberry32, choice } from './rng';
import { solve } from './linalg';

export interface ShapResult {
  baseValue: number;   // E[f(X)] sur le fond de référence
  fx: number;          // f(x)
  values: number[];    // contribution de chaque variable ; somme = fx − baseValue
  nCoalitions: number;
}

function binom(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

function* combinations(n: number, k: number): Generator<number[]> {
  const idx = Array.from({ length: k }, (_, i) => i);
  while (true) {
    yield idx.slice();
    let i = k - 1;
    while (i >= 0 && idx[i] === n - k + i) i--;
    if (i < 0) return;
    idx[i]++;
    for (let j = i + 1; j < k; j++) idx[j] = idx[j - 1] + 1;
  }
}

export function kernelShap(
  f: (x: Float64Array) => number,
  x: number[],
  background: number[][],
  bgWeights: number[],
  opts: { nsamples?: number; seed?: number } = {},
): ShapResult {
  const P = x.length;
  const wsum = bgWeights.reduce((a, b) => a + b, 0);
  const bw = bgWeights.map((w) => w / wsum);
  const nb = background.length;
  const row = new Float64Array(P);

  const evalMask = (mask: Uint8Array): number => {
    let s = 0;
    for (let b = 0; b < nb; b++) {
      const bg = background[b];
      for (let j = 0; j < P; j++) row[j] = mask[j] ? x[j] : bg[j];
      s += bw[b] * f(row);
    }
    return s;
  };

  const fnull = evalMask(new Uint8Array(P));
  const fx = evalMask(new Uint8Array(P).fill(1));

  // Variables qui diffèrent d'au moins une ligne du fond
  const varying: number[] = [];
  for (let j = 0; j < P; j++) if (background.some((bg) => bg[j] !== x[j])) varying.push(j);
  const M = varying.length;
  const values = new Array(P).fill(0);
  if (M === 0) return { baseValue: fnull, fx, values, nCoalitions: 0 };
  if (M === 1) { values[varying[0]] = fx - fnull; return { baseValue: fnull, fx, values, nCoalitions: 0 }; }

  let nsamples = opts.nsamples ?? 2 * M + 2048;
  const maxSamples = 2 ** 30;
  if (M <= 30) nsamples = Math.min(nsamples, 2 ** M - 2);
  else nsamples = Math.min(nsamples, maxSamples);

  const rand = mulberry32(opts.seed ?? 20240611);
  const masks: Uint8Array[] = [];
  const kw: number[] = [];
  const seen = new Map<string, number>();
  const add = (m: Uint8Array, w: number, dedupe: boolean) => {
    if (dedupe) {
      const key = m.join('');
      const at = seen.get(key);
      if (at !== undefined) { kw[at] += w; return; }
      seen.set(key, masks.length);
    }
    masks.push(m); kw.push(w);
  };

  const nSubsetSizes = Math.ceil((M - 1) / 2);
  const nPaired = Math.floor((M - 1) / 2);
  const weightVector = Array.from({ length: nSubsetSizes }, (_, i) => {
    const s = i + 1;
    return ((M - 1) / (s * (M - s))) * (i < nPaired ? 2 : 1);
  });
  const wvs = weightVector.reduce((a, b) => a + b, 0);
  for (let i = 0; i < nSubsetSizes; i++) weightVector[i] /= wvs;

  let nFull = 0;
  let left = nsamples;
  const remaining = weightVector.slice();
  for (let s = 1; s <= nSubsetSizes; s++) {
    let nSub = binom(M, s);
    if (s <= nPaired) nSub *= 2;
    if ((left * remaining[s - 1]) / nSub >= 1 - 1e-8) {
      nFull++;
      left -= nSub;
      if (remaining[s - 1] < 1) {
        const d = 1 - remaining[s - 1];
        for (let i = 0; i < remaining.length; i++) remaining[i] /= d;
      }
      let w = weightVector[s - 1] / binom(M, s);
      if (s <= nPaired) w /= 2;
      for (const comb of combinations(M, s)) {
        const m = new Uint8Array(M);
        for (const c of comb) m[c] = 1;
        add(m, w, false);
        if (s <= nPaired) add(m.map((v) => 1 - v) as Uint8Array, w, false);
      }
    } else break;
  }
  const nFixed = masks.length;
  const samplesLeft = nsamples - nFixed;
  if (nFull !== nSubsetSizes && samplesLeft > 0) {
    let rw = weightVector.slice();
    for (let i = 0; i < nPaired; i++) rw[i] /= 2;
    rw = rw.slice(nFull);
    const rs = rw.reduce((a, b) => a + b, 0);
    rw = rw.map((v) => v / rs);
    const perm = Array.from({ length: M }, (_, i) => i);
    let added = 0, guard = 0;
    while (added < samplesLeft && guard < 4 * samplesLeft) {
      guard++;
      const s = choice(rand, rw) + nFull + 1;
      for (let i = M - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      const m = new Uint8Array(M);
      for (let i = 0; i < s; i++) m[perm[i]] = 1;
      const before = masks.length;
      add(m, 1, true);
      if (masks.length > before) added++;
      if (added < samplesLeft && s <= nPaired) {
        const c = m.map((v) => 1 - v) as Uint8Array;
        const b2 = masks.length;
        add(c, 1, true);
        if (masks.length > b2) added++;
      }
    }
    const weightLeft = weightVector.slice(nFull).reduce((a, b) => a + b, 0);
    let srand = 0;
    for (let i = nFixed; i < kw.length; i++) srand += kw[i];
    for (let i = nFixed; i < kw.length; i++) kw[i] *= weightLeft / srand;
  }

  // Évaluation du modèle sur chaque coalition
  const full = new Uint8Array(P);
  const ey = masks.map((m) => {
    full.fill(0);
    for (let j = 0; j < P; j++) if (!varying.includes(j)) full[j] = 1;
    for (let i = 0; i < M; i++) if (m[i]) full[varying[i]] = 1;
    return evalMask(full);
  });

  // Régression pondérée sous contrainte Σφ = f(x) − E[f]
  const total = fx - fnull;
  const last = M - 1;
  const A = Array.from({ length: last }, () => new Array(last).fill(0));
  const b = new Array(last).fill(0);
  const e = new Array(last);
  for (let n = 0; n < masks.length; n++) {
    const m = masks[n];
    const yAdj = ey[n] - fnull - m[last] * total;
    for (let j = 0; j < last; j++) e[j] = m[j] - m[last];
    const w = kw[n];
    for (let j = 0; j < last; j++) {
      if (e[j] === 0) continue;
      const we = w * e[j];
      b[j] += we * yAdj;
      for (let k = 0; k < last; k++) A[j][k] += we * e[k];
    }
  }
  const phi = solve(A, b);
  const phiLast = total - phi.reduce((a, v) => a + v, 0);
  for (let i = 0; i < last; i++) values[varying[i]] = phi[i];
  values[varying[last]] = phiLast;
  return { baseValue: fnull, fx, values, nCoalitions: masks.length };
}
