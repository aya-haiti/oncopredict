import { Link } from 'react-router-dom';
import { PageHead } from '../components/ui';
export default function NotFound() {
  return (
    <>
      <PageHead crumbs={[{ label: 'Page introuvable' }]} title="Page introuvable" lead="La page demandée n’existe pas ou a été déplacée." />
      <section className="section"><div className="container btn-row">
        <Link to="/" className="btn btn--primary">Retour à l’accueil</Link>
        <Link to="/prediction" className="btn btn--secondary">Tester la plateforme</Link>
      </div></section>
    </>
  );
}
