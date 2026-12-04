import { Prediction } from '../lib/model';
import { pctP, pct } from '../lib/format';
import { ProbabilityBars } from './Charts';

export function resultSentence(p: Prediction): string {
  const maj = p.classe === 'maligne' ? p.pMaligne : p.pBenigne;
  const cls = p.classe === 'maligne' ? 'malignes' : 'bénignes';
  if (maj >= 0.9) return `Les mesures de ces cellules ressemblent fortement à celles des tumeurs ${cls} étudiées. L’outil est confiant dans ce résultat (${pctP(maj)}).`;
  if (maj >= 0.7) return `Les mesures de ces cellules se rapprochent plutôt de celles des tumeurs ${cls} étudiées. Le niveau de confiance est modéré (${pctP(maj)}).`;
  return `Les mesures de ces cellules se situent entre les deux profils. Le résultat penche vers « ${p.classe === 'maligne' ? 'maligne' : 'bénigne'} » (${pctP(maj)}), mais il doit être lu avec une grande prudence.`;
}

export function confidenceLabel(p: Prediction): string {
  const maj = Math.max(p.pMaligne, p.pBenigne);
  return maj >= 0.9 ? 'Confiance élevée' : maj >= 0.7 ? 'Confiance modérée' : 'Résultat incertain';
}

export function ProbabilitiesBlock({ p }: { p: Prediction }) {
  return (
    <div>
      <h3 style={{ fontSize: '1rem' }}>Répartition des probabilités</h3>
      <ProbabilityBars pMaligne={p.pMaligne} />
    </div>
  );
}
