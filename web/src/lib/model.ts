/**
 * Réimplémentation exacte du modèle OncoPredict (VotingClassifier « soft » de
 * scikit-learn composé d'une régression logistique, d'un SVM RBF et d'un KNN),
 * à partir des paramètres exportés depuis model.pkl / scaler.pkl.
 * Toutes les probabilités renvoyées sont P(maligne) (classe 0 du jeu WDBC).
 */
import raw from '../data/model.json';

interface ModelJson {
  features: string[];
  scaler: { mean: number[]; scale: number[] };
  lr: { coef: number[]; intercept: number };
  svm: { gamma: number; supportVectors: number[][]; dualCoef: number[]; intercept: number; probA: number; probB: number };
  knn: { k: number; X: number[][]; y: number[] };
}
const M = raw as unknown as ModelJson;
export const FEATURES: string[] = M.features;
export const N_FEATURES = FEATURES.length;

const P = N_FEATURES;
const mean = Float64Array.from(M.scaler.mean);
const scale = Float64Array.from(M.scaler.scale);
const lrCoef = Float64Array.from(M.lr.coef);
const sv = Float64Array.from(M.svm.supportVectors.flat());
const nSv = M.svm.supportVectors.length;
const dual = Float64Array.from(M.svm.dualCoef);
const knnX = Float64Array.from(M.knn.X.flat());
const knnY = Int8Array.from(M.knn.y);
const nKnn = M.knn.y.length;
const K = M.knn.k;

export function standardize(x: ArrayLike<number>, out = new Float64Array(P)): Float64Array {
  for (let j = 0; j < P; j++) out[j] = (x[j] - mean[j]) / scale[j];
  return out;
}

/** Régression logistique : P(maligne) = 1 − σ(w·z + b). */
export function lrProba(z: Float64Array): number {
  let s = M.lr.intercept;
  for (let j = 0; j < P; j++) s += lrCoef[j] * z[j];
  return 1 - 1 / (1 + Math.exp(-s));
}

/** Calibration de Platt de libsvm puis couplage par paires (k = 2), comme scikit-learn. */
function libsvmBinaryProba(dec: number): number {
  const fApB = dec * M.svm.probA + M.svm.probB;
  let r01 = fApB >= 0 ? Math.exp(-fApB) / (1 + Math.exp(-fApB)) : 1 / (1 + Math.exp(fApB));
  r01 = Math.min(Math.max(r01, 1e-7), 1 - 1e-7);
  const r = [[0, r01], [1 - r01, 0]];
  const Q = [[r[1][0] * r[1][0], -r[1][0] * r[0][1]], [0, r[0][1] * r[0][1]]];
  Q[1][0] = Q[0][1];
  const p = [0.5, 0.5];
  const Qp = [0, 0];
  const eps = 0.005 / 2;
  for (let it = 0; it < 100; it++) {
    let pQp = 0;
    for (let t = 0; t < 2; t++) { Qp[t] = Q[t][0] * p[0] + Q[t][1] * p[1]; pQp += p[t] * Qp[t]; }
    let maxErr = 0;
    for (let t = 0; t < 2; t++) maxErr = Math.max(maxErr, Math.abs(Qp[t] - pQp));
    if (maxErr < eps) break;
    for (let t = 0; t < 2; t++) {
      const diff = (-Qp[t] + pQp) / Q[t][t];
      p[t] += diff;
      pQp = (pQp + diff * (diff * Q[t][t] + 2 * Qp[t])) / (1 + diff) / (1 + diff);
      for (let j = 0; j < 2; j++) { Qp[j] = (Qp[j] + diff * Q[t][j]) / (1 + diff); p[j] /= 1 + diff; }
    }
  }
  return p[0];
}

/** SVM à noyau RBF : P(maligne). */
export function svmProba(z: Float64Array): number {
  let f = M.svm.intercept;
  const g = M.svm.gamma;
  for (let i = 0; i < nSv; i++) {
    let d = 0;
    const o = i * P;
    for (let j = 0; j < P; j++) { const t = z[j] - sv[o + j]; d += t * t; }
    f += dual[i] * Math.exp(-g * d);
  }
  return libsvmBinaryProba(-f);
}

/** KNN (k = 5, distance de Manhattan, pondération inverse à la distance) : P(maligne). */
export function knnProba(z: Float64Array): number {
  const bestD = new Float64Array(K).fill(Infinity);
  const bestI = new Int32Array(K).fill(-1);
  for (let i = 0; i < nKnn; i++) {
    let d = 0;
    const o = i * P;
    for (let j = 0; j < P; j++) d += Math.abs(z[j] - knnX[o + j]);
    if (d < bestD[K - 1]) {
      let pos = K - 1;
      while (pos > 0 && bestD[pos - 1] > d) { bestD[pos] = bestD[pos - 1]; bestI[pos] = bestI[pos - 1]; pos--; }
      bestD[pos] = d; bestI[pos] = i;
    }
  }
  let w0 = 0, wt = 0;
  const hasZero = bestD[0] === 0;
  for (let n = 0; n < K; n++) {
    const w = hasZero ? (bestD[n] === 0 ? 1 : 0) : 1 / bestD[n];
    wt += w;
    if (knnY[bestI[n]] === 0) w0 += w;
  }
  return w0 / wt;
}

export interface Prediction {
  pMaligne: number;
  pBenigne: number;
  classe: 'maligne' | 'benigne';
  composants: { lr: number; svm: number; knn: number };
}

const zbuf = new Float64Array(P);
/** Probabilité P(maligne) du vote souple (moyenne des trois modèles). */
export function probaMaligne(x: ArrayLike<number>): number {
  const z = standardize(x, zbuf);
  return (lrProba(z) + svmProba(z) + knnProba(z)) / 3;
}

export function predict(x: ArrayLike<number>): Prediction {
  const z = standardize(x, new Float64Array(P));
  const lr = lrProba(z), svm = svmProba(z), knn = knnProba(z);
  const pM = (lr + svm + knn) / 3;
  const pB = ((1 - lr) + (1 - svm) + (1 - knn)) / 3;
  return { pMaligne: pM, pBenigne: pB, classe: pM >= pB ? 'maligne' : 'benigne', composants: { lr, svm, knn } };
}
