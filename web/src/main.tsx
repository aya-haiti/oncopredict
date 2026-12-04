import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router-dom';

// Aperçu hébergé (cadre isolé) : routeur en mémoire ; déploiement Vercel : URLs réelles.
const Router = import.meta.env.VITE_ROUTER === 'memory' ? MemoryRouter : BrowserRouter;
import '@fontsource-variable/inter';
import './styles/global.css';
import { AppProvider } from './state';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import PredictionPage from './pages/Prediction';
import Explicabilite from './pages/Explicabilite';
import Performances from './pages/Performances';
import Donnees from './pages/Donnees';
import APropos from './pages/APropos';
import NotFound from './pages/NotFound';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <AppProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/prediction" element={<PredictionPage />} />
            <Route path="/explicabilite" element={<Explicabilite />} />
            <Route path="/performances" element={<Performances />} />
            <Route path="/donnees" element={<Donnees />} />
            <Route path="/a-propos" element={<APropos />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </AppProvider>
    </Router>
  </StrictMode>,
);
