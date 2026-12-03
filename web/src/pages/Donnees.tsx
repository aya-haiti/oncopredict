import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import project from '../data/project.json';
import { PageHead, Notice } from '../components/ui';
import { HBarList, Histogram } from '../components/Charts';
import { FEATURE_INFO, GROUPS, BASES, labelOf } from '../content/features';
import { num, pct, smart } from '../lib/format';

const eda = (project as any).eda;

export default function Donnees() {
  const corr = Object.entries(eda.correlations as Record<string, number>)
    .map(([n, v]) => ({ j: FEATURE_INFO.findIndex((f) => f.name === n), v })).sort((a, b) => b.v - a.v);
  const [feat, setFeat] = useState<number>(corr[0].j);
  const fd = eda.features[feat];
  const pM = eda.maligne / eda.total;

  return (
    <>
      <PageHead crumbs={[{ label: 'Exploration des données' }]} eyebrow="Analyse exploratoire" title="Exploration des données"
        lead="Le jeu Breast Cancer Wisconsin (Diagnostic) décrit 569 prélèvements par cytoponction à l’aiguille fine, chacun caractérisé par 30 mesures calculées sur une image numérisée." />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container stack">
          <div className="grid grid-2">
            <section className="card" aria-labelledby="rep">
              <h2 id="rep" style={{ fontSize: '1.3rem' }}>Répartition des classes</h2>
              <div className="prob-bar" style={{ height: 28, margin: '16px 0 8px' }} role="img" aria-label={`${eda.maligne} malignes (${pct(pM)}), ${eda.benigne} bénignes (${pct(1 - pM)})`}>
                <div style={{ width: `${pM * 100}%`, background: '#b3261e' }} />
                <div style={{ width: `${(1 - pM) * 100}%`, background: '#18753c' }} />
              </div>
              <div className="legend-row">
                <span><span className="legend-dot" style={{ background: '#b3261e' }} />Malignes : <strong style={{ color: 'var(--ink)' }}>{eda.maligne}</strong> ({pct(pM)})</span>
                <span><span className="legend-dot" style={{ background: '#18753c' }} />Bénignes : <strong style={{ color: 'var(--ink)' }}>{eda.benigne}</strong> ({pct(1 - pM)})</span>
              </div>
              <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>Le jeu est modérément déséquilibré : la proportion de cas bénins est conservée dans les jeux d’entraînement et de test grâce à un découpage stratifié.</p>
            </section>
            <section className="card" aria-labelledby="struct">
              <h2 id="struct" style={{ fontSize: '1.3rem' }}>Structure des 30 variables</h2>
              <p className="small muted">Dix mesures du noyau cellulaire, chacune résumée par trois statistiques :</p>
              <ul className="small" style={{ paddingLeft: '1.2em', marginBottom: 12 }}>
                {GROUPS.map((g) => <li key={g.key}><strong>{g.label}</strong> — {g.description}</li>)}
              </ul>
              <ul className="tag-list">{BASES.map((b) => <li key={b.key} className="badge badge--neutral" title={b.description}>{b.label}</li>)}</ul>
            </section>
          </div>

          <section className="card" aria-labelledby="corr">
            <h2 id="corr" style={{ fontSize: '1.3rem' }}>Variables les plus liées au diagnostic</h2>
            <p className="muted small">Valeur absolue du coefficient de corrélation de Pearson entre chaque variable et le diagnostic (malin = 1), sur les 569 observations. Une corrélation n’implique pas de lien de causalité.</p>
            <div className="split">
              <HBarList ariaLabel="Corrélations, rangs 1 à 8" max={1} format={(v) => num(v, 2)} items={corr.slice(0, 8).map((c) => ({ label: labelOf(c.j), value: c.v }))} />
              <HBarList ariaLabel="Corrélations, rangs 9 à 16" max={1} format={(v) => num(v, 2)} items={corr.slice(8, 16).map((c) => ({ label: labelOf(c.j), value: c.v }))} />
            </div>
          </section>

          <section className="card" aria-labelledby="dist">
            <div className="card-head" style={{ flexWrap: 'wrap' }}>
              <div>
                <h2 id="dist" style={{ fontSize: '1.3rem' }}>Distribution d’une variable selon la classe</h2>
                <p className="muted small" style={{ margin: 0 }}>{FEATURE_INFO[feat].base.description}</p>
              </div>
              <div className="field" style={{ minWidth: 280 }}>
                <label htmlFor="feat-sel">Variable</label>
                <select id="feat-sel" className="input" value={feat} onChange={(e) => setFeat(Number(e.target.value))} style={{ marginTop: 6 }}>
                  {GROUPS.map((g, gi) => (
                    <optgroup key={g.key} label={g.label}>
                      {FEATURE_INFO.slice(gi * 10, gi * 10 + 10).map((f) => <option key={f.index} value={f.index}>{f.label}</option>)}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>
            <div className="split" style={{ alignItems: 'start' }}>
              <Histogram edges={fd.hist.edges} a={fd.hist.maligne} b={fd.hist.benigne} labelA="Malignes" labelB="Bénignes"
                ariaLabel={`Histogramme de ${labelOf(feat)} par classe`} />
              <div className="table-wrap">
                <table>
                  <caption>{labelOf(feat)}</caption>
                  <thead><tr><th scope="col">Statistique</th><th scope="col" className="num">Malignes</th><th scope="col" className="num">Bénignes</th></tr></thead>
                  <tbody>
                    <tr><th scope="row">Moyenne</th><td className="num">{smart(fd.maligne.mean)}</td><td className="num">{smart(fd.benigne.mean)}</td></tr>
                    <tr><th scope="row">Médiane</th><td className="num">{smart(fd.maligne.median)}</td><td className="num">{smart(fd.benigne.median)}</td></tr>
                    <tr><th scope="row">Écart-type</th><td className="num">{smart(fd.maligne.std)}</td><td className="num">{smart(fd.benigne.std)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <Notice title="Source des données">
            <p>W. H. Wolberg, W. N. Street, O. L. Mangasarian, <em>Breast Cancer Wisconsin (Diagnostic)</em>, UCI Machine Learning Repository, 1995.
              Données publiques et anonymisées, également distribuées avec scikit-learn.</p>
          </Notice>
          <p><Link to="/performances" className="link-arrow">Voir les performances des modèles <ArrowRight size={16} aria-hidden="true" /></Link></p>
        </div>
      </section>
    </>
  );
}
