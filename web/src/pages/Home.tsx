import { Link } from 'react-router-dom';
import { ArrowRight, MousePointerClick, FileSpreadsheet, Lightbulb, ChartColumn, Database, ListChecks, Play, FileText, SearchCheck } from 'lucide-react';
import project from '../data/project.json';
import { CellIllustration } from '../components/Brand';
import { Notice } from '../components/ui';
import { pct } from '../lib/format';

const perf = (project as any).performance;
const best = Math.max(...perf.models.map((m: any) => m.accuracy));
const bestNames = perf.models.filter((m: any) => m.accuracy === best).map((m: any) => m.name);

const FEATURES = [
  { icon: MousePointerClick, title: 'Prédiction individuelle', text: 'Tester le modèle de classification à partir de données d’exemple, puis consulter la classe prédite et les probabilités estimées.', to: '/prediction', cta: 'Lancer une prédiction' },
  { icon: FileSpreadsheet, title: 'Prédiction multiple', text: 'Analyser plusieurs observations simultanément à partir d’un fichier CSV, puis télécharger les résultats.', to: '/prediction?mode=csv', cta: 'Importer un fichier CSV' },
  { icon: Lightbulb, title: 'Explicabilité des prédictions', text: 'Comprendre les variables qui influencent chaque décision du modèle grâce aux méthodes SHAP et LIME.', to: '/explicabilite', cta: 'Comprendre une prédiction' },
  { icon: ChartColumn, title: 'Comparaison des modèles', text: 'Consulter l’exactitude, le F1, la précision, le rappel et les matrices de confusion des modèles étudiés.', to: '/performances', cta: 'Voir les performances' },
  { icon: Database, title: 'Exploration des données', text: 'Découvrir les caractéristiques du jeu de données et les variables les plus liées au diagnostic.', to: '/donnees', cta: 'Explorer les données' },
];

const STEPS = [
  { icon: ListChecks, title: 'Choisir un exemple de données', text: 'Sélectionnez une observation bénigne ou maligne du jeu public, ou personnalisez les mesures.' },
  { icon: Play, title: 'Lancer la prédiction', text: 'Le modèle d’ensemble analyse les 30 mesures en quelques instants, directement dans votre navigateur.' },
  { icon: FileText, title: 'Consulter les résultats', text: 'Retrouvez la classe prédite, les probabilités estimées et une explication du résultat.' },
  { icon: SearchCheck, title: 'Comprendre les facteurs influents', text: 'Identifiez les variables qui ont le plus pesé dans la prédiction et dans quel sens.' },
];

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Projet académique en intelligence artificielle</span>
            <h1 id="hero-title">L’intelligence artificielle au service de la compréhension des données médicales</h1>
            <p className="lead">
              OncoPredict est une plateforme académique permettant d’explorer la classification du cancer du sein à l’aide du
              Machine Learning et de comprendre les facteurs qui influencent les prédictions des modèles.
            </p>
            <div className="btn-row">
              <Link to="/prediction" className="btn btn--primary">Tester la plateforme <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link to="/a-propos" className="btn btn--secondary">En savoir plus</Link>
            </div>
          </div>
          <figure className="hero-figure" style={{ margin: 0 }}>
            <CellIllustration />
            <figcaption>
              Les 30 variables décrivent la forme et la texture des noyaux cellulaires observés sur des images numérisées
              de prélèvements par cytoponction à l’aiguille fine.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="chiffres">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Repères</span>
            <h2 id="chiffres">Le projet en quelques chiffres</h2>
            <p>Données publiques Breast Cancer Wisconsin (Diagnostic). Les valeurs ci-dessous sont issues des fichiers du projet et ont été recalculées pour vérification.</p>
          </div>
          <div className="grid grid-4">
            <div className="stat"><div className="stat-value">569</div><div className="stat-label">observations</div><div className="stat-note">212 malignes, 357 bénignes</div></div>
            <div className="stat"><div className="stat-value">30</div><div className="stat-label">variables étudiées</div><div className="stat-note">10 mesures × 3 statistiques</div></div>
            <div className="stat"><div className="stat-value">6</div><div className="stat-label">modèles comparés</div><div className="stat-note">dont un modèle d’ensemble par vote</div></div>
            <div className="stat stat--green"><div className="stat-value">{pct(best, 2)}</div><div className="stat-label">exactitude du meilleur modèle</div>
              <div className="stat-note">{bestNames.join(' et ')}, sur {perf.testSize} observations de test</div></div>
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="fonctionnalites">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Fonctionnalités</span>
            <h2 id="fonctionnalites">Ce que permet la plateforme</h2>
            <p>Chaque fonctionnalité est accessible sans connaissance préalable en intelligence artificielle.</p>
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
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="utilisation">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Mode d’emploi</span>
            <h2 id="utilisation">Comment utiliser OncoPredict ?</h2>
            <p>Quatre étapes suffisent pour obtenir une prédiction et comprendre ce qui l’a déterminée.</p>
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

      <section className="section--tight" style={{ paddingBottom: 56 }}>
        <div className="container">
          <Notice title="Avertissement">
            <p>OncoPredict est un projet pédagogique. Les résultats sont des prédictions expérimentales produites par un modèle statistique :
              ils ne constituent pas un diagnostic médical et ne doivent pas être utilisés pour une décision clinique.</p>
          </Notice>
        </div>
      </section>
    </>
  );
}
