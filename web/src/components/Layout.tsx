import { ReactNode, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, ExternalLink } from 'lucide-react';
import { BrandMark } from './Brand';

export const NAV = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/prediction', label: 'Prédiction' },
  { to: '/explicabilite', label: 'Explicabilité' },
  { to: '/performances', label: 'Performances' },
  { to: '/a-propos', label: 'À propos' },
];
const TITLES: Record<string, string> = {
  '/': 'Accueil', '/prediction': 'Prédiction', '/explicabilite': 'Explicabilité', '/performances': 'Performances',
  '/donnees': 'Exploration des données', '/a-propos': 'À propos',
};
export const PORTFOLIO = 'https://aya-haiti-portfolio.vercel.app/';

export function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    const t = TITLES[pathname];
    document.title = t && pathname !== '/' ? `${t} — OncoPredict` : 'OncoPredict — Classification du cancer du sein et explicabilité';
    document.getElementById('contenu')?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <header className="header">
        <div className="container">
          <div className="header-top">
            <Link to="/" className="brand" aria-label="OncoPredict — retour à l’accueil">
              <BrandMark />
              <span>
                <span className="brand-name">Onco<span>Predict</span></span>
                <span className="brand-tag" style={{ display: 'block' }}>Projet académique · Classification du cancer du sein</span>
              </span>
            </Link>
            <div className="header-actions">
              <Link to="/prediction" className="btn btn--primary">Tester la plateforme <ArrowRight size={18} aria-hidden="true" /></Link>
              <button type="button" className="btn btn--secondary menu-btn" aria-expanded={open} aria-controls="nav-principale" onClick={() => setOpen(!open)}>
                {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />} Menu
              </button>
            </div>
          </div>
        </div>
        <nav className={`nav${open ? ' open' : ''}`} id="nav-principale" aria-label="Navigation principale">
          <div className="container">
            <ul>
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'active' : undefined)}>{n.label}</NavLink>
                </li>
              ))}
              <li className="nav-cta"><Link to="/prediction" className="btn btn--primary" style={{ width: '100%' }}>Tester la plateforme</Link></li>
            </ul>
          </div>
        </nav>
      </header>
      <main id="contenu" tabIndex={-1} style={{ outline: 'none' }}>{children}</main>
      <footer className="footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <Link to="/" className="brand" style={{ marginBottom: 16 }}>
                <BrandMark size={32} />
                <span className="brand-name" style={{ fontSize: '1.1rem' }}>Onco<span>Predict</span></span>
              </Link>
              <p className="small muted" style={{ marginTop: 16, maxWidth: 420 }}>
                Plateforme académique indépendante, réalisée dans le cadre d’un projet de fin d’études.
                Les résultats affichés sont des prédictions expérimentales et ne constituent en aucun cas un diagnostic médical.
              </p>
            </div>
            <div>
              <h2>Plateforme</h2>
              <ul>
                {NAV.slice(1).map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
                <li><Link to="/donnees">Exploration des données</Link></li>
              </ul>
            </div>
            <div>
              <h2>Ressources</h2>
              <ul>
                <li><a href="https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic" target="_blank" rel="noreferrer">Jeu de données WDBC (UCI) <ExternalLink size={12} aria-hidden="true" /><span className="sr-only"> (nouvelle fenêtre)</span></a></li>
                <li><a href={PORTFOLIO} target="_blank" rel="noreferrer">Portfolio de l’auteure <ExternalLink size={12} aria-hidden="true" /><span className="sr-only"> (nouvelle fenêtre)</span></a></li>
                <li><a href="https://github.com/aya-haiti" target="_blank" rel="noreferrer">GitHub <ExternalLink size={12} aria-hidden="true" /><span className="sr-only"> (nouvelle fenêtre)</span></a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>OncoPredict · Projet de fin d’études 2025-2026 · Aya Haiti</span>
            <span>Interface indépendante, sans lien avec un organisme public.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
