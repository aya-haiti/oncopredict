import { Link } from 'react-router-dom';
import { ArrowRight, Syringe, Microscope, ScanLine, Ruler } from 'lucide-react';
import project from '../data/project.json';
import { PageHead, Notice } from '../components/ui';
import { BASES, GROUPS } from '../content/features';
import { pct, smart, num } from '../lib/format';

const eda = (project as any).eda;

const JOURNEY = [
  { icon: Syringe, t: 'Le prélèvement', d: 'Une fine aiguille prélève quelques cellules de la masse détectée dans le sein : c’est la cytoponction.' },
  { icon: Microscope, t: 'L’observation', d: 'Les cellules sont étalées sur une lame et observées au microscope.' },
  { icon: ScanLine, t: 'La numérisation', d: 'L’image est numérisée et le contour de chaque noyau cellulaire est tracé.' },
  { icon: Ruler, t: 'Les mesures', d: 'Dix caractéristiques sont calculées pour chaque noyau : taille, forme, texture, régularité…' },
];

function sentence(b: number, m: number): string {
  const r = m / b;
  if (Math.abs(r - 1) < 0.03) return 'Quasiment identique dans les deux groupes : cette mesure, seule, distingue mal les cas.';
  if (r >= 1.9) return `En moyenne ${num(r, 1)} fois plus élevée chez les tumeurs malignes.`;
  return `En moyenne ${Math.round((r - 1) * 100)} % plus élevée chez les tumeurs malignes.`;
}

export default function Donnees() {
  const pM = eda.maligne / eda.total;
  const rows = BASES.map((b, i) => ({ b, f: eda.features[i] })).sort((x, y) => (y.f.maligne.mean / y.f.benigne.mean) - (x.f.maligne.mean / x.f.benigne.mean));

  return (
    <>
      <PageHead crumbs={[{ label: 'Les mesures' }]} eyebrow="Comprendre les données" title="Ce que l’outil observe"
        lead="OncoPredict ne voit pas de radiographie : il lit des mesures précises réalisées sur le noyau des cellules. Voici d’où elles viennent et ce qu’elles révèlent." />

      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Du prélèvement aux mesures</span>
            <h2>D’où viennent les données ?</h2>
          </div>
          <ol className="steps">
            {JOURNEY.map((s, i) => (
              <li key={s.t} className="step">
                <div className="step-top"><span className="step-num" aria-hidden="true">{i + 1}</span><s.icon size={22} aria-hidden="true" /></div>
                <h3 style={{ fontSize: '1.05rem' }}>{s.t}</h3>
                <p className="muted" style={{ fontSize: '.925rem', marginBottom: 0 }}>{s.d}</p>
              </li>
            ))}
          </ol>
          <p className="muted small">Chaque caractéristique est ensuite résumée de trois façons : {GROUPS.map((g) => g.label.toLowerCase()).join(', ')}. Cela donne 30 mesures par cas.</p>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="diff">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Ce qui distingue les cellules</span>
            <h2 id="diff">Bénignes ou malignes : des différences visibles</h2>
            <p>Valeurs moyennes observées sur les {eda.total} cas étudiés. Les cellules des tumeurs malignes ont tendance à avoir un noyau plus grand et un contour plus irrégulier.</p>
          </div>
          <div className="card">
            {rows.map(({ b, f }) => {
              const max = Math.max(f.maligne.mean, f.benigne.mean);
              return (
                <div key={b.key} className="compare-row">
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{b.label}</div>
                    <div className="small muted" style={{ lineHeight: 1.4 }}>{b.description}</div>
                  </div>
                  <div>
                    <div className="compare-bars" role="img" aria-label={`${b.label} : moyenne ${smart(f.maligne.mean)} chez les tumeurs malignes, ${smart(f.benigne.mean)} chez les bénignes`}>
                      <div className="compare-bar"><span>Malignes</span><span className="track"><span className="fill" style={{ display: 'block', width: `${(f.maligne.mean / max) * 100}%`, background: 'var(--rose)' }} /></span><span className="v">{smart(f.maligne.mean)}</span></div>
                      <div className="compare-bar"><span>Bénignes</span><span className="track"><span className="fill" style={{ display: 'block', width: `${(f.benigne.mean / max) * 100}%`, background: 'var(--green)' }} /></span><span className="v">{smart(f.benigne.mean)}</span></div>
                    </div>
                    <p className="small" style={{ margin: '6px 0 0', color: 'var(--ink)' }}>{sentence(f.benigne.mean, f.maligne.mean)}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="chart-note">Ces moyennes décrivent des groupes, pas un cas individuel : une tumeur bénigne peut présenter un grand noyau, et inversement. C’est pourquoi l’outil combine les 30 mesures.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="rep">
        <div className="container grid grid-2" style={{ alignItems: 'center' }}>
          <div>
            <span className="eyebrow">Les cas étudiés</span>
            <h2 id="rep" style={{ fontSize: '1.5rem' }}>{eda.total} prélèvements réels et anonymisés</h2>
            <p className="muted">Issus d’un hôpital universitaire du Wisconsin (États-Unis), ces cas sont mis à disposition publiquement pour la recherche et l’enseignement. Chaque cas est associé à son diagnostic final.</p>
          </div>
          <div className="card">
            <div className="prob-bar" style={{ height: 22, marginBottom: 12 }} role="img" aria-label={`${eda.maligne} malignes (${pct(pM)}), ${eda.benigne} bénignes (${pct(1 - pM)})`}>
              <div style={{ width: `${pM * 100}%`, background: 'var(--rose)' }} />
              <div style={{ width: `${(1 - pM) * 100}%`, background: 'var(--green)' }} />
            </div>
            <div className="legend-row">
              <span><span className="legend-dot" style={{ background: 'var(--rose)' }} />Tumeurs malignes : <strong style={{ color: 'var(--ink)' }}>{eda.maligne}</strong> ({pct(pM, 0)})</span>
              <span><span className="legend-dot" style={{ background: 'var(--green)' }} />Tumeurs bénignes : <strong style={{ color: 'var(--ink)' }}>{eda.benigne}</strong> ({pct(1 - pM, 0)})</span>
            </div>
          </div>
        </div>
        <div className="container" style={{ marginTop: 32 }}>
          <Notice title="Source">
            <p>W. H. Wolberg, W. N. Street et O. L. Mangasarian, <em>Breast Cancer Wisconsin (Diagnostic)</em>, Université du Wisconsin, 1995. Données publiques et anonymisées.</p>
          </Notice>
          <p style={{ marginTop: 24 }}><Link to="/prediction" className="link-arrow">Faire une analyse avec ces mesures <ArrowRight size={16} aria-hidden="true" /></Link></p>
        </div>
      </section>
    </>
  );
}
