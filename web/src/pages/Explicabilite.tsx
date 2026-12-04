import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { PageHead, Notice, Disclosure, ClassBadge, Spinner } from '../components/ui';
import { ContributionChart, HBarList, ProbabilityBar } from '../components/Charts';
import { FEATURE_INFO, labelOf, describe, familyOf, topicOf } from '../content/features';
import project from '../data/project.json';
import { EXAMPLES, useApp, useExplanation } from '../state';
import { predict } from '../lib/model';
import { num, signed, smart } from '../lib/format';
import type { Explanation } from '../lib/explain';

type Sel = 'analysis' | 'benigne' | 'maligne';
const pts = (v: number) => `${signed(v * 100, 1)} pt`;
const EDA = (project as any).eda;
const MEANS = (EDA.features as any[]).map((f) => ({ m: f.maligne.mean, b: f.benigne.mean, all: (f.maligne.mean * EDA.maligne + f.benigne.mean * EDA.benigne) / EDA.total }));

export default function Explicabilite() {
  const { analysis } = useApp();
  const [sel, setSel] = useState<Sel>(analysis ? 'analysis' : 'maligne');
  const values = sel === 'analysis' && analysis ? analysis.values : EXAMPLES[sel === 'benigne' ? 'benigne' : 'maligne'].values;
  const pred = useMemo(() => predict(values), [values]);
  const ex = useExplanation(values);
  const sourceLabel = sel === 'analysis'
    ? (analysis?.source === 'custom' ? 'votre dernière analyse (mesures personnalisées)' : `votre dernière analyse (cas ${analysis?.source === 'maligne' ? 'malin' : 'bénin'})`)
    : `l’exemple de cas ${sel === 'maligne' ? 'malin' : 'bénin'}`;

  return (
    <>
      <PageHead crumbs={[{ label: 'Comprendre le résultat' }]} eyebrow="Intelligence artificielle explicable" title="Comprendre les décisions du modèle"
        lead="Un modèle d’intelligence artificielle peut produire une prédiction. Les méthodes d’explicabilité permettent de mieux comprendre les caractéristiques qui ont influencé cette prédiction." />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container stack">
          <fieldset className="fieldset card" style={{ padding: 20 }}>
            <legend className="sr-only">Résultat à expliquer</legend>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <span style={{ fontWeight: 600, color: 'var(--ink)', marginRight: 8 }}>Résultat à expliquer :</span>
                {([['analysis', 'Ma dernière analyse'], ['benigne', 'Exemple bénin'], ['maligne', 'Exemple malin']] as [Sel, string][]).map(([id, l]) => (
                  (id !== 'analysis' || analysis) && (
                    <label key={id} className={`radio-card${sel === id ? ' checked' : ''}`} style={{ padding: '8px 14px', alignItems: 'center' }}>
                      <input type="radio" name="sel" checked={sel === id} onChange={() => setSel(id)} style={{ marginTop: 0 }} />
                      <strong style={{ fontWeight: 550 }}>{l}</strong>
                    </label>
                  )
                ))}
              </div>
              <Link to="/prediction" className="link-arrow">Analyser un autre cas <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </fieldset>

          <section className="card card--accent" aria-labelledby="res">
            <div className="result-head">
              <div>
                <h2 id="res" style={{ fontSize: '1.05rem', color: 'var(--muted)', fontWeight: 500 }}>Résultat analysé</h2>
                <p className={`result-class ${pred.classe}`} style={{ marginTop: 0 }}>Profil {pred.classe === 'maligne' ? 'malin' : 'bénin'}</p>
                <p className="small muted" style={{ margin: '4px 0 0' }}>Source : {sourceLabel}.</p>
              </div>
              {sel !== 'analysis' && (
                <dl className="kv" style={{ background: 'var(--bg-alt)', padding: '12px 16px', border: '1px solid var(--line)', borderRadius: 8 }}>
                  <dt>Diagnostic réel du cas</dt><dd><ClassBadge classe={EXAMPLES[sel].trueClass} /></dd>
                </dl>
              )}
            </div>
            <div style={{ marginTop: 20, maxWidth: 560 }}><ProbabilityBar pMaligne={pred.pMaligne} /></div>
          </section>

          {ex.status === 'loading' && (
            <div className="loading-box" aria-live="polite"><Spinner label="Analyse des facteurs en cours… quelques secondes." /></div>
          )}
          {ex.status === 'error' && <Notice tone="error" title="Explication indisponible" role="alert"><p>{ex.error} Rechargez la page puis réessayez.</p></Notice>}
          {ex.status === 'done' && ex.data && <ExplanationView data={ex.data} values={values} />}
          {!analysis && (
            <Notice title="Expliquer votre propre analyse">
              <p>Lancez une analyse depuis la page <Link to="/prediction">Faire une analyse</Link> : elle sera automatiquement proposée ici.</p>
              <p><Link to="/prediction" className="btn btn--secondary btn--sm"><Play size={16} aria-hidden="true" /> Faire une analyse</Link></p>
            </Notice>
          )}
        </div>
      </section>
    </>
  );
}

function ExplanationView({ data, values }: { data: Explanation; values: number[] }) {
  const { shap } = data;
  const ranked = shap.values.map((v, j) => ({ j, v })).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  const top5 = ranked.slice(0, 5);
  const top10 = ranked.slice(0, 10);
  const rest = ranked.slice(10).reduce((s, r) => s + r.v, 0);
  const towardM = ranked.filter((r) => r.v > 0).slice(0, 5);
  const towardB = ranked.filter((r) => r.v < 0).slice(0, 5);
  const malin = shap.fx >= 0.5;
  const conf = Math.max(shap.fx, 1 - shap.fx);
  const confTxt = conf >= 0.9 ? 'une confiance élevée' : conf >= 0.7 ? 'une confiance modérée' : 'une confiance faible : le cas est proche de la limite';
  const isHigh = (j: number) => values[j] > MEANS[j].all;
  // Mesure « typique » du résultat : sa valeur est plus proche de la moyenne de la classe prédite
  const typical = (j: number) => Math.abs(values[j] - (malin ? MEANS[j].m : MEANS[j].b)) < Math.abs(values[j] - (malin ? MEANS[j].b : MEANS[j].m));
  const support = ranked.filter((r) => (malin ? r.v > 0 : r.v < 0));
  const seen = new Set<string>();
  const reasons = support.filter((r) => typical(r.j)).filter((r) => { const k = familyOf(r.j); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 3);
  const against = ranked.find((r) => (malin ? r.v < 0 : r.v > 0));
  const supportSum = support.reduce((s, r) => s + Math.abs(r.v), 0);
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const other = malin ? 'bénignes' : 'malignes';

  return (
    <>
      <section className="card" aria-labelledby="interp">
        <span className="eyebrow">En résumé</span>
        <h2 id="interp" style={{ fontSize: '1.3rem' }}>Pourquoi ce résultat ?</h2>
        <div className="prose">
          <p style={{ fontSize: '1.05rem' }}>
            L’outil a classé ce cas comme <strong className={malin ? 'txt-malin' : 'txt-benin'}>{malin ? 'malin' : 'bénin'}</strong>, avec {confTxt}.
          </p>
          <h3 style={{ fontSize: '1rem', marginTop: 20 }}>Ce qui l’a orienté vers ce résultat</h3>
          <ul className="reasons">
            {reasons.map((r) => (
              <li key={r.j} style={{ borderLeftColor: malin ? "var(--rose)" : "var(--green)" }}>
                <span>{cap(describe(r.j, isHigh(r.j)))}.</span>
                <span className="small muted">
                  {labelOf(r.j)} : <strong style={{ color: 'var(--ink)' }}>{smart(values[r.j])}</strong>, contre {smart(malin ? MEANS[r.j].b : MEANS[r.j].m)} en moyenne chez les tumeurs {other}.
                </span>
              </li>
            ))}
          </ul>
          {against && (
            <>
              <h3 style={{ fontSize: '1rem', marginTop: 20 }}>Et dans l’autre sens ?</h3>
              <p>
                Dans le calcul de l’outil, une mesure a joué en sens inverse : {topicOf(against.j)} ({FEATURE_INFO[against.j].base.label.toLowerCase()}, {FEATURE_INFO[against.j].group.short}).
                {' '}{Math.abs(against.v) < 0.25 * supportSum
                  ? 'Son effet est resté faible et n’a pas modifié le résultat.'
                  : 'Son effet est notable : le résultat doit être lu avec prudence.'}
              </p>
            </>
          )}
        </div>
      </section>

      <section className="card" aria-labelledby="top5">
        <h2 id="top5" style={{ fontSize: '1.3rem' }}>Les cinq caractéristiques les plus influentes</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Rang</th><th scope="col" style={{ minWidth: 170 }}>Caractéristique</th><th scope="col" className="num">Valeur mesurée</th><th scope="col">Effet</th><th scope="col" className="num">Influence</th></tr></thead>
            <tbody>
              {top5.map((r, i) => (
                <tr key={r.j}>
                  <td>{i + 1}</td>
                  <th scope="row" style={{ fontWeight: 550 }}>{labelOf(r.j)}<span className="small muted top5-desc" style={{ fontWeight: 400 }}>{FEATURE_INFO[r.j].base.description}</span></th>
                  <td className="num">{smart(values[r.j])}</td>
                  <td>{r.v > 0 ? <span className="badge badge--red">vers « malin »</span> : <span className="badge badge--green">vers « bénin »</span>}</td>
                  <td className="num"><strong>{pts(r.v)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="chart-note">L’influence est exprimée en points de pourcentage : elle indique de combien chaque mesure a fait monter ou descendre la probabilité d’un profil malin.</p>
      </section>

      <section className="card" aria-labelledby="chart">
        <h2 id="chart" style={{ fontSize: '1.3rem' }}>L’influence de chaque caractéristique</h2>
        <p className="muted small">Les dix caractéristiques les plus influentes, puis l’effet cumulé de toutes les autres.</p>
        <ContributionChart ariaLabel="Influence des caractéristiques sur la probabilité d’un profil malin"
          items={[...top10.map((r) => ({ label: labelOf(r.j), value: r.v, detail: `valeur ${smart(values[r.j])}` })), { label: 'Les 20 autres mesures', value: rest }]} />
      </section>

      <div className="grid grid-2">
        <section className="card" aria-labelledby="vm" style={{ borderTop: '3px solid var(--rose)' }}>
          <h2 id="vm" style={{ fontSize: '1.1rem' }}>Ce qui oriente vers « malin »</h2>
          {towardM.length ? <HBarList ariaLabel="Caractéristiques orientant vers un profil malin" color="#b4466b" format={(v) => `${num(v * 100, 1)} pt`}
            items={towardM.map((r) => ({ label: labelOf(r.j), value: r.v }))} /> : <p className="muted">Aucune caractéristique n’oriente dans ce sens.</p>}
        </section>
        <section className="card" aria-labelledby="vb" style={{ borderTop: '3px solid var(--green)' }}>
          <h2 id="vb" style={{ fontSize: '1.1rem' }}>Ce qui oriente vers « bénin »</h2>
          {towardB.length ? <HBarList ariaLabel="Caractéristiques orientant vers un profil bénin" color="#2f7a5f" format={(v) => `${num(v * 100, 1)} pt`}
            items={towardB.map((r) => ({ label: labelOf(r.j), value: -r.v }))} /> : <p className="muted">Aucune caractéristique n’oriente dans ce sens.</p>}
        </section>
      </div>

      <Notice title="Influence ne veut pas dire cause">
        <p>Ces explications décrivent la façon dont l’outil a raisonné pour ce cas précis. Elles ne signifient pas qu’une caractéristique
          <strong> cause</strong> la maladie, et ne remplacent pas l’interprétation d’un médecin anatomopathologiste.</p>
      </Notice>

      <Disclosure title="Voir le détail des 30 mesures">
        <div className="table-wrap" style={{ maxHeight: 440, overflowY: 'auto' }}>
          <table>
            <thead><tr><th scope="col">Caractéristique</th><th scope="col" className="num">Valeur</th><th scope="col" className="num">Influence</th></tr></thead>
            <tbody>
              {ranked.map((r) => <tr key={r.j}><th scope="row" style={{ fontWeight: 500 }}>{labelOf(r.j)}</th><td className="num">{smart(values[r.j])}</td><td className="num">{pts(r.v)}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p className="chart-note">Les influences sont calculées avec la méthode des valeurs de Shapley, une approche reconnue d’intelligence artificielle explicable : leur somme correspond exactement à l’écart entre la probabilité moyenne et le résultat du cas.</p>
      </Disclosure>
    </>
  );
}
