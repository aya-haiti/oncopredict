import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, Search, ShieldCheck } from 'lucide-react';
import project from '../data/project.json';
import { PageHead, Notice } from '../components/ui';
import { pct } from '../lib/format';

const perf = (project as any).performance;
const m = perf.models.find((x: any) => x.name === 'Voting Ensemble');
const [[tpM, fnM], [fpB, tnB]] = m.confusion as number[][];
const totalM = tpM + fnM, totalB = fpB + tnB, correct = tpM + tnB;

function Dots({ ok, ko, color, label }: { ok: number; ko: number; color: string; label: string }) {
  return (
    <div role="img" aria-label={label} style={{ display: 'flex', flexWrap: 'wrap', gap: 5, maxWidth: 420 }}>
      {Array.from({ length: ok + ko }, (_, i) => (
        <span key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: i < ok ? color : '#fff', border: `2px solid ${i < ok ? color : 'var(--amber)'}` }} />
      ))}
    </div>
  );
}

export default function Performances() {
  return (
    <>
      <PageHead crumbs={[{ label: 'Fiabilité' }]} eyebrow="Évaluation" title="Quelle confiance accorder à l’outil ?"
        lead="Pour mesurer sa fiabilité, l’outil a été testé sur des cas qu’il n’avait jamais vus pendant son apprentissage. Voici ce qu’il en ressort, en toute transparence." />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container stack">
          <section className="card" aria-labelledby="global" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.3fr)', gap: 40, alignItems: 'center' }}>
            <div>
              <span className="eyebrow">Résultat global</span>
              <div className="big-figure">{pct(m.accuracy, 1)}</div>
              <p style={{ fontSize: '1.1rem', color: 'var(--ink)', marginTop: 12 }} id="global">des cas correctement reconnus</p>
              <p className="muted" style={{ marginBottom: 0 }}>Soit <strong style={{ color: 'var(--ink)' }}>{correct} cas sur {perf.testSize}</strong>, tous inconnus de l’outil au moment du test.</p>
            </div>
            <div className="grid" style={{ gap: 16 }}>
              {[
                { icon: Search, t: 'Une méthode rigoureuse', d: `Les ${perf.trainSize + perf.testSize} cas ont été séparés en deux : ${perf.trainSize} pour l’apprentissage, ${perf.testSize} mis de côté pour le test.` },
                { icon: ShieldCheck, t: 'Le meilleur de plusieurs approches', d: 'Plusieurs méthodes d’intelligence artificielle ont été comparées ; l’outil combine les plus performantes.' },
                { icon: CircleCheck, t: 'Des résultats vérifiés', d: 'Les performances annoncées ont été recalculées et reproduites à l’identique.' },
              ].map((x) => (
                <div key={x.t} className="pledge"><span className="card-icon" aria-hidden="true"><x.icon size={20} /></span><div><h3>{x.t}</h3><p>{x.d}</p></div></div>
              ))}
            </div>
          </section>

          <div className="grid grid-2">
            <section className="card" aria-labelledby="mal" style={{ borderTop: '3px solid var(--rose)' }}>
              <h2 id="mal" style={{ fontSize: '1.2rem' }}>Tumeurs malignes</h2>
              <p className="big-figure" style={{ fontSize: '2.6rem', color: 'var(--rose)', margin: '8px 0' }}>{tpM} <span style={{ fontSize: '1.2rem', color: 'var(--muted)', letterSpacing: 0 }}>sur {totalM} reconnues</span></p>
              <Dots ok={tpM} ko={fnM} color="#b4466b" label={`${tpM} tumeurs malignes reconnues sur ${totalM}`} />
              <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>{fnM} cas malin a été classé à tort comme bénin. C’est l’erreur la plus importante à surveiller : elle rappelle qu’un outil ne remplace jamais un examen médical.</p>
            </section>
            <section className="card" aria-labelledby="ben" style={{ borderTop: '3px solid var(--green)' }}>
              <h2 id="ben" style={{ fontSize: '1.2rem' }}>Tumeurs bénignes</h2>
              <p className="big-figure" style={{ fontSize: '2.6rem', color: 'var(--green)', margin: '8px 0' }}>{tnB} <span style={{ fontSize: '1.2rem', color: 'var(--muted)', letterSpacing: 0 }}>sur {totalB} reconnues</span></p>
              <Dots ok={tnB} ko={fpB} color="#2f7a5f" label={`${tnB} tumeurs bénignes reconnues sur ${totalB}`} />
              <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>{fpB} cas bénin a été classé à tort comme malin.</p>
            </section>
          </div>
          <p className="small muted" style={{ margin: 0 }}>Chaque point représente un cas du test. Les points vides, cerclés d’ocre, sont les cas mal reconnus.</p>

          <Notice tone="warning" title="Ce que ces chiffres ne disent pas">
            <p>Ces résultats ont été obtenus sur un nombre limité de cas ({perf.testSize}), issus d’un seul centre médical et d’une période ancienne.
              Ils montrent l’intérêt de l’approche, mais ne garantissent pas la même fiabilité dans d’autres conditions. OncoPredict reste un outil de démonstration.</p>
          </Notice>
          <p><Link to="/explicabilite" className="link-arrow">Comprendre comment l’outil prend ses décisions <ArrowRight size={16} aria-hidden="true" /></Link></p>
        </div>
      </section>
    </>
  );
}
