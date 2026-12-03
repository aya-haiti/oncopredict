import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import project from '../data/project.json';
import { PageHead, Notice, Disclosure } from '../components/ui';
import { ConfusionMatrix, RocChart } from '../components/Charts';
import { pct, num } from '../lib/format';

const perf = (project as any).performance;
interface Model {
  name: string; accuracy: number; f1: number; detailed: boolean;
  precisionMaligne?: number; recallMaligne?: number; f1Maligne?: number;
  precisionBenigne?: number; recallBenigne?: number; f1Benigne?: number;
  auc?: number; confusion?: number[][]; roc?: number[][];
}
const MODELS = perf.models as Model[];
const DEPLOYED = 'Voting Ensemble';
const BEST = Math.max(...MODELS.map((m) => m.accuracy));
const COLORS: Record<string, string> = { 'Voting Ensemble': '#1b3a8a', SVM: '#18753c', 'Régression logistique': '#8a5a00', KNN: '#6b4fa0' };
const DASH: Record<string, string | undefined> = { SVM: '6 3', 'Régression logistique': '2 3', KNN: '8 3 2 3' };

function DotPlot() {
  const lo = 0.94, hi = 1.0, W = 640, rowH = 34, left = 190, right = 24, top = 30;
  const x = (v: number) => left + ((v - lo) / (hi - lo)) * (W - left - right);
  const sorted = [...MODELS].sort((a, b) => b.accuracy - a.accuracy || b.f1 - a.f1);
  const H = top + sorted.length * rowH + 10;
  return (
    <figure style={{ margin: 0 }}>
      <div style={{ overflowX: 'auto', maxWidth: '100%' }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: 760, minWidth: 520, height: 'auto', display: 'block' }} role="img"
          aria-label={`Exactitude et F1 par modèle : ${sorted.map((m) => `${m.name} ${pct(m.accuracy, 2)} et ${pct(m.f1, 2)}`).join(' ; ')}`}>
          {[0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 1].map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={top - 8} y2={H - 6} stroke="#e6e9ef" />
              <text x={x(t)} y={top - 14} fontSize="10.5" textAnchor="middle" fill="#8a8f99">{num(t * 100, 0)} %</text>
            </g>
          ))}
          {sorted.map((m, i) => {
            const y = top + i * rowH + rowH / 2;
            return (
              <g key={m.name}>
                <text x={left - 14} y={y + 4} fontSize="12.5" textAnchor="end" fill="#161616" fontWeight={m.name === DEPLOYED ? 650 : 400}>{m.name}</text>
                <line x1={x(Math.min(m.accuracy, m.f1))} x2={x(Math.max(m.accuracy, m.f1))} y1={y} y2={y} stroke="#c3c7cf" strokeWidth="2" />
                <circle cx={x(m.accuracy)} cy={y} r="6" fill="#1b3a8a"><title>{`Exactitude ${pct(m.accuracy, 2)}`}</title></circle>
                <rect x={x(m.f1) - 5.5} y={y - 5.5} width="11" height="11" fill="#fff" stroke="#18753c" strokeWidth="2"><title>{`F1 ${pct(m.f1, 2)}`}</title></rect>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="legend-row">
        <span><span className="legend-dot" style={{ background: '#1b3a8a', borderRadius: '50%' }} />Exactitude</span>
        <span><span className="legend-dot" style={{ background: '#fff', border: '2px solid #18753c' }} />F1 (classe bénigne)</span>
        <span>Axe tronqué entre 94 % et 100 % pour lisibilité</span>
      </div>
    </figure>
  );
}

const d = (v?: number) => (v === undefined ? '—' : pct(v, 2));

export default function Performances() {
  const detailed = MODELS.filter((m) => m.detailed);
  const [sel, setSel] = useState<string>(DEPLOYED);
  const m = detailed.find((x) => x.name === sel)!;
  const errs = m.confusion ? m.confusion[0][1] + m.confusion[1][0] : 0;

  return (
    <>
      <PageHead crumbs={[{ label: 'Performances' }]} eyebrow="Évaluation" title="Évaluation et comparaison des modèles"
        lead="Six modèles d’apprentissage automatique ont été entraînés et évalués sur le même découpage des données. Cette page présente leurs résultats sur des observations jamais vues pendant l’entraînement." />

      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container stack">
          <div className="grid grid-3">
            <div className="stat"><div className="stat-value">{perf.trainSize}</div><div className="stat-label">observations d’entraînement</div><div className="stat-note">80 % des données</div></div>
            <div className="stat"><div className="stat-value">{perf.testSize}</div><div className="stat-label">observations de test</div><div className="stat-note">{perf.testMaligne} malignes, {perf.testBenigne} bénignes</div></div>
            <div className="stat stat--green"><div className="stat-value">{pct(BEST, 2)}</div><div className="stat-label">meilleure exactitude</div><div className="stat-note">SVM et Voting Ensemble : 2 erreurs sur {perf.testSize}</div></div>
          </div>

          <section className="card" aria-labelledby="comp">
            <div className="card-head">
              <div>
                <h2 id="comp" style={{ fontSize: '1.3rem' }}>Comparaison des six modèles</h2>
                <p className="muted small" style={{ margin: 0 }}>Exactitude et F1 issus du projet ; autres indicateurs recalculés sur le même jeu de test.</p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Modèle</th><th scope="col" className="num">Exactitude</th><th scope="col" className="num">F1</th>
                    <th scope="col" className="num">Précision<br /><span className="muted small">(maligne)</span></th>
                    <th scope="col" className="num">Rappel<br /><span className="muted small">(maligne)</span></th>
                    <th scope="col" className="num">Spécificité</th><th scope="col" className="num">AUC ROC</th>
                  </tr>
                </thead>
                <tbody>
                  {MODELS.map((x) => (
                    <tr key={x.name} className={x.name === DEPLOYED ? 'highlight' : undefined}>
                      <th scope="row" style={{ fontWeight: x.name === DEPLOYED ? 650 : 500 }}>
                        {x.name}{' '}
                        {x.name === DEPLOYED && <span className="badge badge--blue">Modèle déployé</span>}
                        {!x.detailed && <sup><a href="#note-rf" aria-label="Voir la note sur les modèles non sauvegardés">*</a></sup>}
                      </th>
                      <td className="num" style={{ fontWeight: x.accuracy === BEST ? 700 : 400 }}>{pct(x.accuracy, 2)}</td>
                      <td className="num">{pct(x.f1, 2)}</td>
                      <td className="num">{d(x.precisionMaligne)}</td><td className="num">{d(x.recallMaligne)}</td>
                      <td className="num">{d(x.recallBenigne)}</td><td className="num">{x.auc === undefined ? '—' : num(x.auc, 3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="chart-note" id="note-rf">
              * Random Forest et XGBoost ne sont pas sauvegardés dans l’archive du projet : seuls leur exactitude et leur F1, enregistrés lors de l’expérimentation, sont disponibles.
              Le F1 est calculé, comme dans le projet, avec la classe bénigne comme classe positive (convention par défaut de scikit-learn).
            </p>
          </section>

          <section className="card" aria-labelledby="dots">
            <h2 id="dots" style={{ fontSize: '1.3rem' }}>Exactitude et F1 par modèle</h2>
            <DotPlot />
          </section>

          <section className="card" aria-labelledby="detail">
            <div className="card-head" style={{ flexWrap: 'wrap' }}>
              <div>
                <h2 id="detail" style={{ fontSize: '1.3rem' }}>Analyse détaillée d’un modèle</h2>
                <p className="muted small" style={{ margin: 0 }}>Disponible pour les quatre modèles présents dans l’archive.</p>
              </div>
              <div className="field" style={{ minWidth: 240 }}>
                <label htmlFor="model-sel">Modèle</label>
                <select id="model-sel" className="input" value={sel} onChange={(e) => setSel(e.target.value)} style={{ marginTop: 6 }}>
                  {detailed.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}
                </select>
              </div>
            </div>
            <div className="split" style={{ alignItems: 'start' }}>
              <div className="stack-sm">
                <ConfusionMatrix cm={m.confusion!} />
                <p className="small muted">{m.name} commet {errs} erreur{errs > 1 ? 's' : ''} sur {perf.testSize} observations :
                  {' '}{m.confusion![0][1]} cas malin{m.confusion![0][1] > 1 ? 's' : ''} classé{m.confusion![0][1] > 1 ? 's' : ''} bénin{m.confusion![0][1] > 1 ? 's' : ''} (faux négatif)
                  {' '}et {m.confusion![1][0]} cas bénin{m.confusion![1][0] > 1 ? 's' : ''} classé{m.confusion![1][0] > 1 ? 's' : ''} malin{m.confusion![1][0] > 1 ? 's' : ''} (faux positif).</p>
                <div className="table-wrap">
                  <table>
                    <caption>Indicateurs par classe</caption>
                    <thead><tr><th scope="col">Classe</th><th scope="col" className="num">Précision</th><th scope="col" className="num">Rappel</th><th scope="col" className="num">F1</th></tr></thead>
                    <tbody>
                      <tr><th scope="row">Maligne</th><td className="num">{d(m.precisionMaligne)}</td><td className="num">{d(m.recallMaligne)}</td><td className="num">{d(m.f1Maligne)}</td></tr>
                      <tr><th scope="row">Bénigne</th><td className="num">{d(m.precisionBenigne)}</td><td className="num">{d(m.recallBenigne)}</td><td className="num">{d(m.f1Benigne)}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: '1rem' }}>Courbes ROC (classe positive : maligne)</h3>
                <RocChart series={[...detailed].sort((a, b) => Number(a.name === sel) - Number(b.name === sel)).map((x) => ({
                  name: x.name, points: x.roc!, auc: x.auc!, color: x.name === sel ? COLORS[x.name] : '#c3c7cf', dash: x.name === sel ? undefined : DASH[x.name],
                }))} />
                <p className="chart-note">Le modèle sélectionné est affiché en couleur. Plus la courbe s’approche du coin supérieur gauche, meilleure est la séparation des deux classes.</p>
              </div>
            </div>
          </section>

          <div className="grid grid-2">
            <Disclosure title="Comment lire ces indicateurs ?">
              <dl className="stack-sm" style={{ margin: 0 }}>
                {[
                  ['Exactitude', 'Part des observations correctement classées, toutes classes confondues.'],
                  ['Précision', 'Parmi les observations prédites dans une classe, part de celles qui appartiennent réellement à cette classe.'],
                  ['Rappel (sensibilité)', 'Parmi les observations réellement malignes, part de celles que le modèle a bien identifiées.'],
                  ['Spécificité', 'Parmi les observations réellement bénignes, part de celles que le modèle a bien identifiées.'],
                  ['F1', 'Moyenne harmonique de la précision et du rappel : elle résume l’équilibre entre les deux.'],
                  ['AUC ROC', 'Capacité du modèle à ordonner les observations malignes avant les bénignes, sur tous les seuils possibles (1 = parfait, 0,5 = hasard).'],
                ].map(([t, x]) => <div key={t}><dt style={{ fontWeight: 600, color: 'var(--ink)' }}>{t}</dt><dd style={{ margin: 0 }} className="small muted">{x}</dd></div>)}
              </dl>
            </Disclosure>
            <Disclosure title="Protocole d’évaluation">
              <ul className="small" style={{ margin: 0, paddingLeft: '1.2em' }}>
                <li>Découpage stratifié 80 % / 20 % (<code>random_state=42</code>), identique pour tous les modèles.</li>
                <li>Standardisation des variables ajustée sur le seul jeu d’entraînement.</li>
                <li>Modèle déployé : vote souple entre régression logistique (C = 10), SVM à noyau RBF (C = 1) et KNN (5 voisins, distance de Manhattan, pondération par la distance).</li>
                <li>Les scores du projet ont été reproduits à l’identique à partir des fichiers <code>model.pkl</code> et <code>scaler.pkl</code> avant le calcul des indicateurs complémentaires.</li>
              </ul>
            </Disclosure>
          </div>

          <Notice tone="warning" title="Limites de l’évaluation">
            <p>Le jeu de test compte {perf.testSize} observations : une erreur de classement fait varier l’exactitude d’environ {num(100 / perf.testSize, 2)} point.
              Les écarts entre modèles sont donc faibles au regard de cette incertitude. Ces résultats portent sur un jeu de données académique et
              ne préjugent pas des performances sur d’autres populations ou d’autres conditions d’acquisition.</p>
          </Notice>
          <p><Link to="/donnees" className="link-arrow">Explorer les données utilisées <ArrowRight size={16} aria-hidden="true" /></Link></p>
        </div>
      </section>
    </>
  );
}
