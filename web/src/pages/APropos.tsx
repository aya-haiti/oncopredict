import { Link } from 'react-router-dom';
import { ExternalLink, Target, Lightbulb, ShieldCheck, GraduationCap, Stethoscope } from 'lucide-react';
import { PageHead, Notice } from '../components/ui';
import { PORTFOLIO } from '../components/Layout';

const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer">{children} <ExternalLink size={12} aria-hidden="true" /><span className="sr-only"> (nouvelle fenêtre)</span></a>
);

export default function APropos() {
  return (
    <>
      <PageHead crumbs={[{ label: 'À propos' }]} eyebrow="Notre démarche" title="À propos d’OncoPredict"
        lead="OncoPredict est né d’une conviction : l’intelligence artificielle en santé n’a de valeur que si chacun peut comprendre ce qu’elle fait et pourquoi." />
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container stack">
          <div className="grid grid-3">
            <section className="card" aria-labelledby="obj">
              <span className="card-icon" aria-hidden="true"><Target size={22} /></span>
              <h2 id="obj" style={{ fontSize: '1.15rem' }}>Notre objectif</h2>
              <p className="muted" style={{ marginBottom: 0 }}>Montrer comment une intelligence artificielle peut aider à lire des mesures cellulaires, et rendre ses résultats compréhensibles par tous.</p>
            </section>
            <section className="card" aria-labelledby="comment">
              <span className="card-icon" aria-hidden="true"><Lightbulb size={22} /></span>
              <h2 id="comment" style={{ fontSize: '1.15rem' }}>Comment ça marche</h2>
              <p className="muted" style={{ marginBottom: 0 }}>L’outil a appris à partir de {569} cas réels dont le diagnostic est connu. Face à un nouveau cas, il compare ses mesures à ce qu’il a appris, puis explique ce qui a pesé dans son résultat.</p>
            </section>
            <section className="card" aria-labelledby="eng">
              <span className="card-icon" aria-hidden="true"><ShieldCheck size={22} /></span>
              <h2 id="eng" style={{ fontSize: '1.15rem' }}>Vos données</h2>
              <p className="muted" style={{ marginBottom: 0 }}>Tous les calculs se font sur votre appareil. Rien de ce que vous saisissez n’est transmis, enregistré ou partagé.</p>
            </section>
          </div>

          <section className="card" aria-labelledby="lim" style={{ background: 'var(--bg-alt)' }}>
            <div className="pledge">
              <span className="card-icon" aria-hidden="true" style={{ background: '#fff' }}><Stethoscope size={22} /></span>
              <div>
                <h2 id="lim" style={{ fontSize: '1.2rem' }}>Un outil pédagogique, pas un dispositif médical</h2>
                <ul className="prose" style={{ paddingLeft: '1.2em', margin: '12px 0 0', color: 'var(--text)' }}>
                  <li>OncoPredict ne pose aucun diagnostic et n’a pas été validé pour un usage clinique.</li>
                  <li>Les données proviennent d’un seul centre médical et d’une période ancienne.</li>
                  <li>Les explications décrivent le raisonnement de l’outil, et non les mécanismes biologiques de la maladie.</li>
                  <li>Pour toute question sur votre santé, adressez-vous à un professionnel de santé.</li>
                </ul>
              </div>
            </div>
          </section>

          <div className="grid grid-2">
            <section className="card" aria-labelledby="auteur">
              <span className="card-icon" aria-hidden="true"><GraduationCap size={22} /></span>
              <h2 id="auteur" style={{ fontSize: '1.15rem' }}>Le projet</h2>
              <p style={{ marginBottom: 4 }}>Projet de fin d’études réalisé par <strong style={{ color: 'var(--ink)' }}>Aya Haiti</strong>, élève ingénieure en transformation digitale et intelligence artificielle à l’ENSA Al Hoceima.</p>
              <ul className="small" style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                <li><Ext href={PORTFOLIO}>Portfolio</Ext></li>
                <li><Ext href="https://github.com/aya-haiti">GitHub</Ext></li>
                <li><Ext href="https://www.linkedin.com/in/aya-haiti-530878365">LinkedIn</Ext></li>
              </ul>
            </section>
            <section className="card" aria-labelledby="src">
              <h2 id="src" style={{ fontSize: '1.15rem' }}>Les données</h2>
              <p className="muted">Les cas proviennent de la base publique <em>Breast Cancer Wisconsin (Diagnostic)</em>, constituée par l’Université du Wisconsin et largement utilisée pour la recherche et l’enseignement.</p>
              <p className="small" style={{ marginBottom: 0 }}><Link to="/donnees">Découvrir les mesures utilisées</Link></p>
            </section>
          </div>

          <Notice title="Identité visuelle">
            <p>OncoPredict est un projet académique indépendant. Il n’est rattaché à aucune administration ni à aucun établissement de santé.</p>
          </Notice>
        </div>
      </section>
    </>
  );
}
