import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import project from '../data/project.json';
import { PageHead, Notice, Disclosure, ClassBadge, Spinner } from '../components/ui';
import { ContributionChart, HBarList, ProbabilityBar } from '../components/Charts';
import { FEATURE_INFO, labelOf } from '../content/features';
import { EXAMPLES, useApp, useExplanation } from '../state';
import { predict } from '../lib/model';
import { pctP, pct, num, signed, smart } from '../lib/format';
import { SHAP_NSAMPLES, LIME_NSAMPLES } from '../lib/explain';
import type { LimeStats } from '../lib/lime';

const P = project as any;
const LIME = P.lime as LimeStats;
type Sel = 'analysis' | 'benigne' | 'maligne';
const pts = (v: number) => `${signed(v * 100, 1)} pt`;

function ruleText(j: number, bin: number): string {
  const q = LIME.quartiles[j];
  const l = labelOf(j);
  if (bin === 0) return `${l} ≤ ${smart(q[0])}`;
  if (bin === 3) return `${l} > ${smart(q[2])}`;
  return `${smart(q[bin - 1])} < ${l} ≤ ${smart(q[bin])}`;
}

export default function Explicabilite() {
  const { analysis } = useApp();
  const [sel, setSel] = useState<Sel>(analysis ? 'analysis' : 'maligne');
  const values = sel === 'analysis' && analysis ? analysis.values : EXAMPLES[sel === 'benigne' ? 'benigne' : 'maligne'].values;
  const pred = useMemo(() => predict(values), [values]);
  const ex = useExplanation(values);
  const sourceLabel = sel === 'analysis'
    ? (analysis?.source === 'custom' ? 'votre dernière prédiction (données personnalisées)' : `votre dernière prédiction (exemple de classe ${analysis?.source === 'maligne' ? 'maligne' : 'bénigne'})`)
    : `l’exemple de classe ${sel === 'maligne' ? 'maligne' : 'bénigne'}`;

  return (
    <>
      <PageHead crumbs={[{ label: 'Explicabilité' }]} eyebrow="Intelligence artificielle explicable" title="Comprendre les décisions du modèle"
        lead="Un modèle d’intelligence artificielle peut produire une prédiction. Les méthodes d’explicabilité permettent de mieux comprendre les caractéristiques qui ont influencé cette prédiction." />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container stack">
          <fieldset className="fieldset card" style={{ padding: 20 }}>
            <legend className="sr-only">Prédiction à expliquer</legend>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <span style={{ fontWeight: 600, color: 'var(--ink)', marginRight: 8 }}>Prédiction à expliquer :</span>
                {([['analysis', 'Ma dernière prédiction'], ['benigne', 'Exemple bénin'], ['maligne', 'Exemple malin']] as [Sel, string][]).map(([id, l]) => (
                  (id !== 'analysis' || analysis) && (
                    <label key={id} className={`radio-card${sel === id ? ' checked' : ''}`} style={{ padding: '8px 14px', alignItems: 'center' }}>
                      <input type="radio" name="sel" checked={sel === id} onChange={() => setSel(id)} style={{ marginTop: 0 }} />
                      <strong style={{ fontWeight: 550 }}>{l}</strong>
                    </label>
                  )
                ))}
              </div>
              <Link to="/prediction" className="link-arrow">Analyser d’autres données <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </fieldset>

          <section className="card card--accent" aria-labelledby="res">
            <div className="result-head">
              <div>
                <h2 id="res" style={{ fontSize: '1.05rem', color: 'var(--muted)', fontWeight: 500 }}>Résultat de la prédiction sélectionnée</h2>
                <p className={`result-class ${pred.classe}`} style={{ marginTop: 0 }}>{pred.classe === 'maligne' ? 'Maligne' : 'Bénigne'}</p>
                <p className="small muted" style={{ margin: '4px 0 0' }}>Source : {sourceLabel}.</p>
              </div>
              {sel !== 'analysis' && (
                <dl className="kv" style={{ background: 'var(--bg-alt)', padding: '12px 16px', border: '1px solid var(--line)', borderRadius: 4 }}>
                  <dt>Classe réelle</dt><dd><ClassBadge classe={EXAMPLES[sel].trueClass} /></dd>
                  <dt>Source</dt><dd>WDBC, n° {EXAMPLES[sel].datasetIndex}</dd>
                </dl>
              )}
            </div>
            <div style={{ marginTop: 20, maxWidth: 560 }}><ProbabilityBar pMaligne={pred.pMaligne} /></div>
          </section>

          {ex.status === 'loading' && (
            <div className="loading-box" aria-live="polite">
              <Spinner label={`Calcul des contributions SHAP (${SHAP_NSAMPLES.toLocaleString('fr-FR')} coalitions) et LIME… quelques secondes.`} />
            </div>
          )}
          {ex.status === 'error' && <Notice tone="error" title="Calcul impossible" role="alert"><p>{ex.error} Rechargez la page puis réessayez.</p></Notice>}
          {ex.status === 'done' && ex.data && <ExplanationView data={ex.data} values={values} />}
          {!analysis && (
            <Notice title="Expliquer vos propres données">
              <p>Lancez une prédiction depuis la page <Link to="/prediction">Prédiction</Link> : elle sera automatiquement proposée ici.</p>
              <p><Link to="/prediction" className="btn btn--secondary btn--sm"><Play size={16} aria-hidden="true" /> Lancer une prédiction</Link></p>
            </Notice>
          )}
        </div>
      </section>
    </>
  );
}

function ExplanationView({ data, values }: { data: import('../lib/explain').Explanation; values: number[] }) {
  const { shap, lime } = data;
  const ranked = shap.values.map((v, j) => ({ j, v })).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  const top5 = ranked.slice(0, 5);
  const top10 = ranked.slice(0, 10);
  const rest = ranked.slice(10).reduce((s, r) => s + r.v, 0);
  const towardM = ranked.filter((r) => r.v > 0).slice(0, 5);
  const towardB = ranked.filter((r) => r.v < 0).slice(0, 5);
  const totalAbs = ranked.reduce((s, r) => s + Math.abs(r.v), 0);
  const top5Share = top5.reduce((s, r) => s + Math.abs(r.v), 0) / totalAbs;
  const cls = shap.fx >= 0.5 ? 'maligne' : 'bénigne';
  const main = top5.filter((r) => (cls === 'maligne' ? r.v > 0 : r.v < 0)).slice(0, 3).map((r) => labelOf(r.j).toLowerCase());
  const against = ranked.find((r) => (cls === 'maligne' ? r.v < 0 : r.v > 0));
  const shapTop5 = new Set(top5.map((r) => r.j));
  const limeTop5 = lime.terms.slice(0, 5).map((t) => t.feature);
  const agree = limeTop5.filter((j) => shapTop5.has(j)).length;

  return (
    <>
      <section className="card" aria-labelledby="interp">
        <h2 id="interp" style={{ fontSize: '1.3rem' }}>Interprétation</h2>
        <div className="prose">
          <p>
            En moyenne, sur les observations de référence, le modèle attribue une probabilité de <strong>{pct(shap.baseValue)}</strong> à la classe maligne.
            Pour cette observation, il estime cette probabilité à <strong>{pctP(shap.fx)}</strong>. Les contributions SHAP décomposent cet écart
            de {signed((shap.fx - shap.baseValue) * 100, 1)} points entre les 30 variables.
          </p>
          <p>
            La prédiction « {cls} » repose principalement sur {main.length ? main.join(', ') : 'un ensemble de variables aux effets modérés'}.
            Les cinq variables les plus influentes expliquent {pct(top5Share, 0)} de l’ensemble des contributions.
            {against && <> À l’inverse, {labelOf(against.j).toLowerCase()} tire la prédiction vers la classe opposée ({pts(against.v)}).</>}
          </p>
        </div>
      </section>

      <section className="card" aria-labelledby="top5">
        <h2 id="top5" style={{ fontSize: '1.3rem' }}>Les cinq variables les plus influentes</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Rang</th><th scope="col" style={{ minWidth: 170 }}>Variable</th><th scope="col" className="num">Valeur mesurée</th><th scope="col">Effet</th><th scope="col" className="num">Contribution</th></tr></thead>
            <tbody>
              {top5.map((r, i) => (
                <tr key={r.j}>
                  <td>{i + 1}</td>
                  <th scope="row" style={{ fontWeight: 550 }}>{labelOf(r.j)}<span className="small muted top5-desc" style={{ fontWeight: 400 }}>{FEATURE_INFO[r.j].base.description}</span></th>
                  <td className="num">{smart(values[r.j])}</td>
                  <td>{r.v > 0 ? <span className="badge badge--red">vers « maligne »</span> : <span className="badge badge--green">vers « bénigne »</span>}</td>
                  <td className="num"><strong>{pts(r.v)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="chart-note">La contribution est exprimée en points de probabilité de la classe maligne.</p>
      </section>

      <section className="card" aria-labelledby="shapchart">
        <div className="card-head">
          <div>
            <h2 id="shapchart" style={{ fontSize: '1.3rem' }}>Contributions SHAP</h2>
            <p className="muted small" style={{ margin: 0 }}>Les dix variables les plus influentes, puis la somme des vingt autres.</p>
          </div>
          <span className="badge badge--blue">Kernel SHAP</span>
        </div>
        <ContributionChart ariaLabel="Contributions SHAP des variables à la probabilité de la classe maligne"
          items={[...top10.map((r) => ({ label: labelOf(r.j), value: r.v, detail: `valeur ${smart(values[r.j])}` })), { label: 'Somme des 20 autres variables', value: rest }]} />
        <dl className="kv" style={{ marginTop: 20 }}>
          <dt>Probabilité de référence (moyenne)</dt><dd className="tabular">{pct(shap.baseValue)}</dd>
          <dt>Somme des contributions</dt><dd className="tabular">{signed((shap.fx - shap.baseValue) * 100, 1)} points</dd>
          <dt>Probabilité estimée pour cette observation</dt><dd className="tabular">{pctP(shap.fx)}</dd>
        </dl>
      </section>

      <div className="grid grid-2">
        <section className="card" aria-labelledby="vm" style={{ borderTop: '3px solid var(--red)' }}>
          <h2 id="vm" style={{ fontSize: '1.1rem' }}>Variables orientant vers « maligne »</h2>
          {towardM.length ? <HBarList ariaLabel="Variables orientant vers la classe maligne" color="#b3261e" format={(v) => `${num(v * 100, 1)} pt`}
            items={towardM.map((r) => ({ label: labelOf(r.j), value: r.v }))} /> : <p className="muted">Aucune variable ne contribue dans ce sens.</p>}
        </section>
        <section className="card" aria-labelledby="vb" style={{ borderTop: '3px solid var(--green)' }}>
          <h2 id="vb" style={{ fontSize: '1.1rem' }}>Variables orientant vers « bénigne »</h2>
          {towardB.length ? <HBarList ariaLabel="Variables orientant vers la classe bénigne" color="#18753c" format={(v) => `${num(v * 100, 1)} pt`}
            items={towardB.map((r) => ({ label: labelOf(r.j), value: -r.v }))} /> : <p className="muted">Aucune variable ne contribue dans ce sens.</p>}
        </section>
      </div>

      <Notice title="Ce que ces résultats signifient, et ce qu’ils ne signifient pas">
        <p>Une contribution SHAP mesure l’effet d’une variable <strong>sur la prédiction du modèle</strong>, pour cette observation précise.
          Elle ne dit pas que la variable <strong>cause</strong> la maladie, ni qu’elle est importante pour tous les cas :
          l’importance globale des variables, calculée sur l’ensemble des données, est une autre notion, présentée dans l’analyse détaillée.</p>
      </Notice>

      <Disclosure title="Consulter l’analyse détaillée (SHAP, LIME et importance globale)">
        <div className="stack">
          <section aria-labelledby="lime">
            <div className="card-head">
              <div>
                <h3 id="lime">Explication locale LIME</h3>
                <p className="muted small" style={{ margin: 0 }}>LIME approche le modèle, autour de cette observation, par un modèle linéaire simple construit sur des règles d’intervalles.</p>
              </div>
              <span className="badge badge--blue">LIME</span>
            </div>
            <ContributionChart ariaLabel="Poids LIME des règles sur la probabilité de la classe maligne"
              items={lime.terms.map((t) => ({ label: ruleText(t.feature, t.bin), value: t.weight }))} />
            <p className="chart-note">
              Poids en points de probabilité de la classe maligne · {LIME_NSAMPLES.toLocaleString('fr-FR')} perturbations ·
              qualité d’ajustement locale R² = {num(lime.score, 2)} · prédiction du modèle local : {pctP(Math.min(1, Math.max(0, lime.localPred)))}.
              {' '}{agree} des cinq premières variables LIME figurent aussi parmi les cinq premières variables SHAP.
            </p>
          </section>
          <hr className="divider" style={{ margin: '8px 0' }} />
          <GlobalImportance />
          <hr className="divider" style={{ margin: '8px 0' }} />
          <section aria-labelledby="all">
            <h3 id="all">Contributions SHAP des 30 variables</h3>
            <div className="table-wrap" style={{ maxHeight: 420, overflowY: 'auto' }}>
              <table>
                <thead><tr><th scope="col">Variable</th><th scope="col" className="num">Valeur</th><th scope="col" className="num">Contribution SHAP</th></tr></thead>
                <tbody>
                  {ranked.map((r) => <tr key={r.j}><th scope="row" style={{ fontWeight: 500 }}>{labelOf(r.j)}</th><td className="num">{smart(values[r.j])}</td><td className="num">{pts(r.v)}</td></tr>)}
                </tbody>
              </table>
            </div>
          </section>
          <section aria-labelledby="meth">
            <h3 id="meth">Méthode de calcul</h3>
            <ul className="prose small" style={{ paddingLeft: '1.2em' }}>
              <li><strong>SHAP</strong> : Kernel SHAP appliqué à la probabilité de la classe maligne du modèle déployé (Voting Ensemble), avec un fond de référence de 10 centres k-means calculés sur le jeu d’entraînement et {SHAP_NSAMPLES.toLocaleString('fr-FR')} coalitions. Les contributions s’additionnent exactement à l’écart entre la prédiction et la probabilité de référence.</li>
              <li><strong>LIME</strong> : discrétisation des variables en quartiles du jeu d’entraînement, {LIME_NSAMPLES.toLocaleString('fr-FR')} perturbations, noyau exponentiel, sélection des 10 variables de plus fort poids et régression ridge.</li>
              <li>Les deux méthodes sont calculées dans le navigateur et testées contre les bibliothèques Python de référence <code>shap</code> et <code>lime</code>. Elles reposent sur un échantillonnage : de très légères variations sont possibles d’une méthode à l’autre.</li>
            </ul>
          </section>
        </div>
      </Disclosure>
    </>
  );
}

function GlobalImportance() {
  const g = P.shapGlobal.meanAbs as number[];
  const shapTop = g.map((v, j) => ({ j, v })).sort((a, b) => b.v - a.v).slice(0, 10);
  const rf = Object.entries(P.eda.rfImportances as Record<string, number>).map(([name, v]) => ({ j: FEATURE_INFO.findIndex((f) => f.name === name), v }))
    .sort((a, b) => b.v - a.v).slice(0, 10);
  return (
    <section aria-labelledby="glob">
      <h3 id="glob">Importance globale des variables</h3>
      <p className="muted small">Ces deux classements portent sur l’ensemble des données, et non sur une observation. Ils répondent à des questions différentes.</p>
      <div className="grid grid-2">
        <div>
          <h4>SHAP moyen (modèle déployé)</h4>
          <p className="small muted">Moyenne de la valeur absolue des contributions SHAP sur les {P.shapGlobal.n} observations du jeu de test.</p>
          <HBarList ariaLabel="Importance SHAP moyenne" format={(v) => `${num(v * 100, 1)} pt`} items={shapTop.map((r) => ({ label: labelOf(r.j), value: r.v }))} />
        </div>
        <div>
          <h4>Importance Random Forest (projet initial)</h4>
          <p className="small muted">Diminution moyenne d’impureté calculée par le modèle Random Forest du projet. Elle décrit ce modèle, pas le modèle déployé.</p>
          <HBarList ariaLabel="Importance Random Forest" color="#5a5f6a" format={(v) => num(v, 3)} items={rf.map((r) => ({ label: labelOf(r.j), value: r.v }))} />
        </div>
      </div>
    </section>
  );
}
