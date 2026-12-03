import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import project from './data/project.json';
import { predict, Prediction } from './lib/model';
import type { Explanation } from './lib/explain';

export type Source = 'benigne' | 'maligne' | 'custom';
export interface Example { datasetIndex: number; trueClass: 'maligne' | 'benigne'; values: number[]; }
export const EXAMPLES = (project as any).examples as Record<'benigne' | 'maligne', Example>;

export interface Analysis { values: number[]; source: Source; prediction: Prediction; at: number; }

interface Ctx {
  analysis: Analysis | null;
  runAnalysis: (values: number[], source: Source) => Analysis;
  clear: () => void;
  getExplanation: (values: number[]) => Promise<Explanation>;
}
const AppCtx = createContext<Ctx | null>(null);

const KEY = 'oncopredict.analysis';
function loadStored(): Analysis | null {
  try {
    const s = sessionStorage.getItem(KEY);
    if (!s) return null;
    const a = JSON.parse(s) as { values: number[]; source: Source; at: number };
    return { ...a, prediction: predict(a.values) };
  } catch { return null; }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [analysis, setAnalysis] = useState<Analysis | null>(loadStored);
  const cache = useRef(new Map<string, Promise<Explanation>>());
  const worker = useRef<Worker | null>(null);
  const pending = useRef(new Map<number, { resolve: (e: Explanation) => void; reject: (e: Error) => void }>());
  const seq = useRef(0);

  useEffect(() => () => worker.current?.terminate(), []);

  const runAnalysis = useCallback((values: number[], source: Source) => {
    const a: Analysis = { values, source, prediction: predict(values), at: Date.now() };
    setAnalysis(a);
    try { sessionStorage.setItem(KEY, JSON.stringify({ values, source, at: a.at })); } catch { /* stockage indisponible */ }
    return a;
  }, []);
  const clear = useCallback(() => {
    setAnalysis(null);
    try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
  }, []);

  const getExplanation = useCallback((values: number[]) => {
    const key = values.join(',');
    const hit = cache.current.get(key);
    if (hit) return hit;
    const p = new Promise<Explanation>((resolve, reject) => {
      if (!worker.current) {
        worker.current = new Worker(new URL('./lib/explain.worker.ts', import.meta.url), { type: 'module' });
        worker.current.onmessage = (e) => {
          const h = pending.current.get(e.data.id);
          if (!h) return;
          pending.current.delete(e.data.id);
          e.data.ok ? h.resolve(e.data.result) : h.reject(new Error(e.data.error));
        };
        worker.current.onerror = () => {
          pending.current.forEach((h) => h.reject(new Error('Le calcul d’explicabilité a échoué.')));
          pending.current.clear();
          worker.current = null;
        };
      }
      const id = ++seq.current;
      pending.current.set(id, { resolve, reject });
      worker.current.postMessage({ id, x: values });
    });
    p.catch(() => cache.current.delete(key));
    cache.current.set(key, p);
    return p;
  }, []);

  return <AppCtx.Provider value={{ analysis, runAnalysis, clear, getExplanation }}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('AppProvider manquant');
  return c;
}

export function useExplanation(values: number[] | null) {
  const { getExplanation } = useApp();
  const [state, setState] = useState<{ status: 'idle' | 'loading' | 'done' | 'error'; data?: Explanation; error?: string }>({ status: 'idle' });
  const key = values ? values.join(',') : '';
  useEffect(() => {
    if (!values) { setState({ status: 'idle' }); return; }
    let alive = true;
    setState({ status: 'loading' });
    getExplanation(values).then(
      (data) => alive && setState({ status: 'done', data }),
      (e) => alive && setState({ status: 'error', error: e.message }),
    );
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, getExplanation]);
  return state;
}
