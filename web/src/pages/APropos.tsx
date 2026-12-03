import { Link } from 'react-router-dom';
import { ExternalLink, Target, Layers, ShieldCheck, BookOpen } from 'lucide-react';
import { PageHead, Notice } from '../components/ui';
import { PORTFOLIO } from '../components/Layout';

const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer">{children} <ExternalLink size={12} aria-hidden="true" /><span className="sr-only"> (nouvelle fenêtre)</span></a>
);

export default function APropos() {
  return (
    <>
      <PageHead crumbs={[{ label: 'À propos' }]} eyebrow="Présentation" title="À propos d’OncoPredict"
        lead="OncoPredict est un projet de fin d’études consacré à la classification des tumeurs du sein par apprentissage automatique et à l’explicabilité des prédictions." />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container stack">
          <div className="grid grid-2">
            <section className="card" aria-labelledby="obj">
              <span className="card-icon" aria-hidden="true"><Target size={22} /></span>
              <h2 id="obj" style={{ fontSize: '1.2rem' }}>Objectif</h2>
              <p>Étudier dans quelle mesure des modèles d’apprentissage automatique peuvent distinguer des tumeurs bénignes et malignes à partir
                de mesures morphologiques, et rendre leurs décisions compréhensibles pour un public non spécialiste.</p>
              <p className="muted small">La plateforme a une vocation pédagogique et démonstrative. Elle n’est ni conçue ni validée pour un usage clinique.</p>
            </section>
            <section className="card" aria-labelledby="ds">
              <span className="card-icon" aria-hidden="true"><BookOpen size={22} /></span>
              <h2 id="ds" style={{ fontSize: '1.2rem' }}>Données</h2>
              <p>Jeu public <em>Breast Cancer Wisconsin (Diagnostic)</em> de l’Université du Wisconsin : 569 observations et 30 variables calculées
                à partir d’images numérisées de cytoponctions à l’aiguille fine de masses mammaires.</p>
              <p className="small"><Link to="/donnees">Explorer les données</Link></p>
            </section>
          </div>

          <section className="card" aria-labelledby="meth">
            <span className="card-icon" aria-hidden="true"><Layers size={22} /></span>
            <h2 id="meth" style={{ fontSize: '1.2rem' }}>Démarche</h2>
            <ol className="prose" style={{ paddingLeft: '1.2em' }}>
              <li>Analyse exploratoire des données et étude des corrélations avec le diagnostic.</li>
              <li>Prétraitement : découpage stratifié 80 % / 20 % et standardisation des variables.</li>
              <li>Entraînement et comparaison de six modèles : régression logistique, SVM, KNN, Random Forest, XGBoost et un modèle d’ensemble par vote.</li>
              <li>Sélection du modèle d’ensemble (régression logistique + SVM + KNN, vote souple), qui obtient la meilleure exactitude à égalité avec le SVM.</li>
              <li>Mise à disposition du modèle dans une interface web, complétée dans cette version par des explications SHAP et LIME.</li>
            </ol>
            <p className="small muted" style={{ marginBottom: 0 }}>
              Le projet initial mentionne également une optimisation des hyperparamètres, une validation croisée et des essais de réseaux de neurones.
              Ces résultats ne figurent pas dans l’archive transmise : ils ne sont donc pas présentés sur cette plateforme.
            </p>
          </section>

          <div className="grid grid-2">
            <section className="card" aria-labelledby="tech">
              <h2 id="tech" style={{ fontSize: '1.2rem' }}>Technologies</h2>
              <dl className="kv">
                <dt>Modélisation</dt><dd>Python, scikit-learn, XGBoost, pandas, NumPy</dd>
                <dt>Projet initial</dt><dd>API FastAPI et interface React</dd>
                <dt>Cette version</dt><dd>React, TypeScript, Vite ; déploiement statique sur Vercel</dd>
                <dt>Explicabilité</dt><dd>Kernel SHAP et LIME, vérifiés avec les bibliothèques <code>shap</code> et <code>lime</code></dd>
              </dl>
              <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>Le modèle entraîné a été converti pour s’exécuter dans le navigateur ; ses prédictions sont identiques à celles de scikit-learn
                sur les 569 observations. Aucune donnée saisie ne quitte votre appareil.</p>
            </section>
            <section className="card" aria-labelledby="auteur">
              <h2 id="auteur" style={{ fontSize: '1.2rem' }}>Auteure</h2>
              <p style={{ marginBottom: 4 }}><strong style={{ color: 'var(--ink)' }}>Aya Haiti</strong></p>
              <p className="muted small">Élève ingénieure en transformation digitale et intelligence artificielle — ENSA Al Hoceima.</p>
              <ul className="small" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                <li style={{ marginBottom: 6 }}><Ext href={PORTFOLIO}>Portfolio</Ext></li>
                <li style={{ marginBottom: 6 }}><Ext href="https://github.com/aya-haiti">GitHub</Ext></li>
                <li><Ext href="https://www.linkedin.com/in/aya-haiti-530878365">LinkedIn</Ext></li>
              </ul>
            </section>
          </div>

          <section className="card" aria-labelledby="lim">
            <span className="card-icon" aria-hidden="true"><ShieldCheck size={22} /></span>
            <h2 id="lim" style={{ fontSize: '1.2rem' }}>Limites et précautions</h2>
            <ul className="prose" style={{ paddingLeft: '1.2em', marginBottom: 0 }}>
              <li>Les données proviennent d’un seul centre et d’une période ancienne ; les performances ne sont pas transposables telles quelles.</li>
              <li>Le jeu de test est de petite taille (114 observations) : chaque erreur pèse près d’un point d’exactitude.</li>
              <li>Les explications SHAP et LIME décrivent le comportement du modèle, et non les mécanismes biologiques de la maladie.</li>
              <li>Aucun résultat affiché ne remplace l’avis d’un professionnel de santé.</li>
            </ul>
          </section>

          <section className="card" aria-labelledby="ref">
            <h2 id="ref" style={{ fontSize: '1.2rem' }}>Références</h2>
            <ol className="small" style={{ paddingLeft: '1.2em', marginBottom: 0 }}>
              <li>Wolberg W. H., Street W. N., Mangasarian O. L. (1995). <em>Breast Cancer Wisconsin (Diagnostic)</em>. UCI Machine Learning Repository.</li>
              <li>Street W. N., Wolberg W. H., Mangasarian O. L. (1993). Nuclear feature extraction for breast tumor diagnosis. <em>SPIE Biomedical Image Processing and Biomedical Visualization</em>, 1905.</li>
              <li>Pedregosa F. et al. (2011). Scikit-learn: Machine Learning in Python. <em>Journal of Machine Learning Research</em>, 12.</li>
              <li>Lundberg S. M., Lee S.-I. (2017). A Unified Approach to Interpreting Model Predictions. <em>NeurIPS 30</em>.</li>
              <li>Ribeiro M. T., Singh S., Guestrin C. (2016). “Why Should I Trust You?” Explaining the Predictions of Any Classifier. <em>KDD ’16</em>.</li>
            </ol>
          </section>

          <Notice title="Identité visuelle">
            <p>L’interface s’inspire des principes de sobriété et d’accessibilité des services publics numériques. OncoPredict reste un projet académique
              indépendant : il n’utilise aucun logo ni symbole officiel et n’est rattaché à aucune administration.</p>
          </Notice>
        </div>
      </section>
    </>
  );
}
