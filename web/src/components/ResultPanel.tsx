import { Prediction } from '../lib/model';
import { pctP, pct } from '../lib/format';
import { ProbabilityBars } from './Charts';
import { Disclosure } from './ui';

export function resultSentence(p: Prediction): string {
  const maj = p.classe === 'maligne' ? p.pMaligne : p.pBenigne;
  const cls = p.classe === 'maligne' ? 'maligne' : 'bénigne';
  const comps = [p.composants.lr, p.composants.svm, p.composants.knn].map((v) => (v >= 0.5 ? 'maligne' : 'benigne'));
  const agree = comps.every((c) => c === p.classe);
  const level = maj >= 0.9 ? 'avec une probabilité élevée' : maj >= 0.7 ? 'avec une probabilité modérée' : 'avec une probabilité proche du seuil de décision';
  return `Le modèle classe cette observation comme ${cls} ${level} (${pctP(maj)}). ` +
    (agree ? 'Les trois modèles qui composent l’ensemble aboutissent à la même conclusion.'
      : 'Les trois modèles qui composent l’ensemble ne sont pas unanimes : le résultat doit être interprété avec prudence.');
}

export function ComponentsDetail({ p }: { p: Prediction }) {
  const rows = [
    { n: 'Régression logistique', v: p.composants.lr },
    { n: 'SVM (noyau RBF)', v: p.composants.svm },
    { n: 'KNN (5 voisins)', v: p.composants.knn },
  ];
  return (
    <Disclosure title="Détail par modèle composant">
      <p className="small muted">Le modèle déployé est un vote « souple » : il calcule la moyenne des probabilités estimées par trois modèles entraînés séparément.</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th scope="col">Modèle</th><th scope="col" className="num">P(maligne)</th><th scope="col" className="num">P(bénigne)</th></tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.n}><th scope="row" style={{ fontWeight: 500 }}>{r.n}</th><td className="num">{pctP(r.v)}</td><td className="num">{pctP(1 - r.v)}</td></tr>)}
            <tr className="highlight"><th scope="row">Moyenne (Voting Ensemble)</th><td className="num"><strong>{pctP(p.pMaligne)}</strong></td><td className="num"><strong>{pctP(p.pBenigne)}</strong></td></tr>
          </tbody>
        </table>
      </div>
    </Disclosure>
  );
}

export function ProbabilitiesBlock({ p }: { p: Prediction }) {
  return (
    <div>
      <h3 style={{ fontSize: '1rem' }}>Répartition des probabilités</h3>
      <ProbabilityBars pMaligne={p.pMaligne} />
    </div>
  );
}
