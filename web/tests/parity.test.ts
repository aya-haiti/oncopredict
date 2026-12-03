import { describe, it, expect } from 'vitest';
import fx from './fixtures/reference.json';
import project from '../src/data/project.json';
import { standardize, lrProba, svmProba, knnProba, probaMaligne } from '../src/lib/model';
import { kernelShap } from '../src/lib/kernelShap';
import { SHAP_NSAMPLES } from '../src/lib/explain';
import { lime, LimeStats } from '../src/lib/lime';

const F = fx as any;
describe('Modèle : parité avec scikit-learn sur les 569 observations', () => {
  it('composants et vote identiques (écart < 1e-9)', () => {
    let maxErr = 0;
    F.X.forEach((x: number[], i: number) => {
      const z = standardize(x);
      maxErr = Math.max(maxErr, Math.abs(lrProba(z) - F.lr[i]), Math.abs(svmProba(z) - F.svm[i]),
        Math.abs(knnProba(z) - F.knn[i]), Math.abs(probaMaligne(x) - F.vote[i]));
    });
    expect(maxErr).toBeLessThan(1e-9);
  });
});

describe('Kernel SHAP : comparaison avec shap.KernelExplainer (30 000 coalitions)', () => {
  const bg = (project as any).shapBackground;
  it('valeur de base identique', () => {
    const r = kernelShap(probaMaligne, F.X[0], bg.data, bg.weights, { nsamples: 100 });
    expect(Math.abs(r.baseValue - F.baseValue)).toBeLessThan(1e-9);
  });
  for (const ref of F.shapRefs) {
    it(`contributions proches pour ${ref.name}`, () => {
      const t0 = performance.now();
      const r = kernelShap(probaMaligne, ref.x, bg.data, bg.weights, { nsamples: SHAP_NSAMPLES });
      const ms = performance.now() - t0;
      const sum = r.values.reduce((a: number, b: number) => a + b, 0);
      expect(Math.abs(sum - (r.fx - r.baseValue))).toBeLessThan(1e-9);
      const maxAbs = Math.max(...ref.shap.map(Math.abs));
      const err = Math.max(...r.values.map((v: number, j: number) => Math.abs(v - ref.shap[j])));
      const top = (a: number[]) => a.map((v, j) => [j, Math.abs(v)]).sort((p, q) => q[1] - p[1]).slice(0, 5).map((p) => p[0]).sort();
      const overlap = top(r.values).filter((j) => top(ref.shap).includes(j)).length;
      console.log(ref.name, 'erreur max', err.toExponential(2), '/ max', maxAbs.toFixed(4), 'top5 commun', overlap, `${ms.toFixed(0)} ms`, r.nCoalitions);
      // Bruit d'échantillonnage du même ordre que shap.KernelExplainer au même budget
      expect(err).toBeLessThan(0.15 * maxAbs + 0.003);
      expect(overlap).toBeGreaterThanOrEqual(3);
    });
  }
});

describe('LIME : comparaison avec lime_tabular (40 000 perturbations)', () => {
  const stats = (project as any).lime as LimeStats;
  for (const ref of F.limeRefs) {
    it(`variables et poids cohérents pour ${ref.name}`, () => {
      const x = F.shapRefs.find((s: any) => s.name === ref.name).x;
      const r = lime(probaMaligne, x, stats, { numSamples: 40000 });
      const refMap = new Map<number, number>(ref.terms.map((t: number[]) => [t[0], t[1]]));
      const common = r.terms.filter((t) => refMap.has(t.feature));
      const top5 = r.terms.slice(0, 5).filter((t) => [...refMap.keys()].slice(0, 5).includes(t.feature)).length;
      const maxW = Math.max(...ref.terms.map((t: number[]) => Math.abs(t[1])));
      const err = Math.max(...common.map((t) => Math.abs(t.weight - (refMap.get(t.feature) as number))));
      console.log(ref.name, 'communes', common.length, 'top5', top5, 'err', err.toFixed(4), 'max', maxW.toFixed(4));
      expect(common.length).toBeGreaterThanOrEqual(7);
      expect(err).toBeLessThan(0.15 * maxW + 0.005);
    });
  }
});

describe('Kernel SHAP : convergence', () => {
  it('l\'écart diminue avec le nombre de coalitions', () => {
    const bg = (project as any).shapBackground; const ref = F.shapRefs[2];
    const e = (ns: number) => { const r = kernelShap(probaMaligne, ref.x, bg.data, bg.weights, { nsamples: ns });
      return Math.max(...r.values.map((v: number, j: number) => Math.abs(v - ref.shap[j]))); };
    expect(e(30000)).toBeLessThan(e(1000));
    expect(e(30000)).toBeLessThan(0.004);
  }, 60000);
});
