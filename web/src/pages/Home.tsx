import { Link } from 'react-router-dom';
import { ArrowRight, MousePointerClick, FileSpreadsheet, Lightbulb, ShieldCheck, Microscope, ListChecks, Play, FileText, SearchCheck, Lock, Eye, HeartHandshake, Stethoscope } from 'lucide-react';
import project from '../data/project.json';
import { CellIllustration } from '../components/Brand';
import { pct } from '../lib/format';

const perf = (project as any).performance;
const deployed = perf.models.find((m: any) => m.name === 'Voting Ensemble');
const correct = deployed.confusion[0][0] + deployed.confusion[1][1];

const FEATURES = [
  { icon: MousePointerClick, title: 'Analyser un cas', text: 'Choisissez un exemple réel et anonymisé, ou ajustez les mesures, puis obtenez un résultat en quelques secondes.', to: '/prediction', cta: 'Faire une analyse' },
  { icon: Lightbulb, title: 'Comprendre le résultat', text: 'Découvrez, en langage clair, les caractéristiques des cellules qui ont le plus pesé dans le résultat.', to: '/explicabilite', cta: 'Comprendre un résultat' },
  { icon: Microscope, title: 'Découvrir les mesures', text: 'Taille, forme, régularité du contour : apprenez ce que décrit chaque mesure et ce qui distingue les cellules.', to: '/donnees', cta: 'Explorer les mesures' },
  { icon: ShieldCheck, title: 'Connaître la fiabilité', text: 'Voyez, sur des cas jamais rencontrés par l’outil, combien ont été correctement reconnus.', to: '/performances', cta: 'Voir la fiabilité' },
  { icon: FileSpreadsheet, title: 'Analyser plusieurs cas', text: 'Importez un fichier contenant plusieurs observations et obtenez un résultat pour chacune.', to: '/prediction?mode=csv', cta: 'Importer un fichier' },
];

const STEPS = [
  { icon: ListChecks, title: 'Choisir un cas', text: 'Sélectionnez un exemple bénin ou malin issu de données publiques, ou personnalisez les mesures.' },
  { icon: Play, title: 'Lancer l’analyse', text: 'L’outil examine les 30 mesures des cellules, directement sur votre appareil.' },
  { icon: FileText, title: 'Lire le résultat', text: 'Le résultat s’accompagne d’un niveau de confiance et d’une explication simple.' },
  { icon: SearchCheck, title: 'Comprendre pourquoi', text: 'Identifiez les caractéristiques qui ont orienté le résultat, et dans quel sens.' },
];

const PLEDGES = [
  { icon: Lock, title: 'Confidentialité', text: 'Les calculs se font dans votre navigateur. Aucune donnée saisie n’est envoyée ni conservée.' },
  { icon: Eye, title: 'Transparence', text: 'Chaque résultat est expliqué : vous voyez ce qui l’a influencé, sans boîte noire.' },
  { icon: HeartHandshake, title: 'Prudence', text: 'OncoPredict est un outil pédagogique. Il ne pose pas de diagnostic et ne remplace pas un médecin.' },
];

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Intelligence artificielle et santé</span>
            <h1 id="hero-title">L’intelligence artificielle au service de la compréhension des données médicales</h1>
            <p className="lead">
              OncoPredict vous aide à comprendre comment une intelligence artificielle distingue, à partir de mesures cellulaires,
              une tumeur du sein bénigne d’une tumeur maligne, et surtout pourquoi elle arrive à ce résultat.
            </p>
            <div className="btn-row">
              <Link to="/prediction" className="btn btn--primary">Tester la plateforme <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link to="/a-propos" className="btn btn--secondary">En savoir plus</Link>
            </div>
          </div>
          <figure className="hero-figure" style={{ margin: 0 }}>
            <CellIllustration />
            <figcaption>
              Chaque analyse repose sur 30 mesures du noyau des cellules, observées au microscope après un prélèvement à l’aiguille fine.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="chiffres">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">En quelques chiffres</span>
            <h2 id="chiffres">Un outil construit sur des données réelles</h2>
            <p>OncoPredict a appris à partir de prélèvements réels, publics et entièrement anonymisés.</p>
          </div>
          <div className="grid grid-3">
            <div className="stat"><div className="stat-value">569</div><div className="stat-label">cas étudiés</div><div className="stat-note">212 tumeurs malignes et 357 bénignes</div></div>
            <div className="stat"><div className="stat-value">30</div><div className="stat-label">mesures par cas</div><div className="stat-note">taille, forme et texture des noyaux cellulaires</div></div>
            <div className="stat stat--green"><div className="stat-value">{pct(deployed.accuracy, 1)}</div><div className="stat-label">de cas correctement reconnus</div>
              <div className="stat-note">{correct} sur {perf.testSize} cas que l’outil n’avait jamais vus</div></div>
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="fonctionnalites">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Ce que vous pouvez faire</span>
            <h2 id="fonctionnalites">Explorer, analyser, comprendre</h2>
            <p>Aucune connaissance en intelligence artificielle n’est nécessaire.</p>
          </div>
          <div className="grid grid-3">
            {FEATURES.map((f) => (
              <Link key={f.title} to={f.to} className="card card--link">
                <span className="card-icon" aria-hidden="true"><f.icon size={22} /></span>
                <span className="card-title">{f.title}</span>
                <p className="muted" style={{ fontSize: '.95rem' }}>{f.text}</p>
                <span className="card-foot">{f.cta} <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            ))}
            <div className="card" style={{ background: 'var(--blue)', borderColor: 'var(--blue)', color: '#fff', display: 'flex', flexDirection: 'column' }}>
              <span className="card-icon" aria-hidden="true" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }}><Stethoscope size={22} /></span>
              <span className="card-title" style={{ color: '#fff' }}>Un doute sur votre santé ?</span>
              <p style={{ fontSize: '.95rem', color: 'rgba(255,255,255,.82)' }}>Seul un professionnel de santé peut poser un diagnostic, à partir d’un examen clinique, d’imagerie et d’analyses. N’hésitez pas à consulter.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="utilisation">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Mode d’emploi</span>
            <h2 id="utilisation">Comment utiliser OncoPredict ?</h2>
            <p>Quatre étapes suffisent pour obtenir un résultat et comprendre ce qui l’a déterminé.</p>
          </div>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step">
                <div className="step-top"><span className="step-num" aria-hidden="true">{i + 1}</span><s.icon size={22} aria-hidden="true" /></div>
                <h3 style={{ fontSize: '1.05rem' }}><span className="sr-only">Étape {i + 1} : </span>{s.title}</h3>
                <p className="muted" style={{ fontSize: '.925rem', marginBottom: 0 }}>{s.text}</p>
              </li>
            ))}
          </ol>
          <Link to="/prediction" className="btn btn--primary">Commencer la démonstration <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="section band-rose" aria-labelledby="engagements">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Nos engagements</span>
            <h2 id="engagements">Un outil pensé pour inspirer confiance</h2>
          </div>
          <div className="grid grid-3">
            {PLEDGES.map((p) => (
              <div key={p.title} className="pledge">
                <span className="card-icon" aria-hidden="true" style={{ background: '#fff' }}><p.icon size={22} /></span>
                <div><h3>{p.title}</h3><p>{p.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
