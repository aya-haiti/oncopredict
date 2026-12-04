import project from '../data/project.json';
import { probaMaligne } from './model';
import { kernelShap, ShapResult } from './kernelShap';

export const SHAP_NSAMPLES = 6000;
const bg = (project as any).shapBackground as { data: number[][]; weights: number[] };

export interface Explanation { shap: ShapResult; }

/** Contribution de chaque mesure au résultat (valeurs de Shapley, Kernel SHAP). */
export function explain(x: number[]): Explanation {
  return { shap: kernelShap(probaMaligne, x, bg.data, bg.weights, { nsamples: SHAP_NSAMPLES }) };
}
