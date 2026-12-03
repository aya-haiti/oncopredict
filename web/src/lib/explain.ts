import project from '../data/project.json';
import { probaMaligne } from './model';
import { kernelShap, ShapResult } from './kernelShap';
import { lime, LimeResult, LimeStats } from './lime';

export const SHAP_NSAMPLES = 6000;
export const LIME_NSAMPLES = 5000;
const bg = (project as any).shapBackground as { data: number[][]; weights: number[] };

export interface Explanation { shap: ShapResult; lime: LimeResult; }

export function explain(x: number[]): Explanation {
  return {
    shap: kernelShap(probaMaligne, x, bg.data, bg.weights, { nsamples: SHAP_NSAMPLES }),
    lime: lime(probaMaligne, x, (project as any).lime as LimeStats, { numSamples: LIME_NSAMPLES }),
  };
}
