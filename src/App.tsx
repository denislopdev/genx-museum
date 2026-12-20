import { Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { TimelinePage } from './pages/TimelinePage';
import { ExhibitPage } from './pages/ExhibitPage';
import { MemoriesPage } from './pages/MemoriesPage';
import { RememberPage } from './pages/RememberPage';
import { RoomsPage } from './pages/RoomsPage';
import { NameMapPage } from './pages/NameMapPage';
import { AboutPage } from './pages/AboutPage';
import { CreditsPage } from './pages/CreditsPage';
import { PrivacyPage } from './pages/PrivacyPage';

export default function App() {
  const location = useLocation();
  const immersive = location.pathname === '/names' || location.pathname === '/names/';

  return (
    <div className={immersive ? 'app-shell app-shell--map' : 'app-shell'}>
      {immersive ? null : <Header />}
      <main className="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/names" element={<NameMapPage />} />
          <Route path="/category/:categoryId" element={<CategoryPage />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/exhibit/:slug" element={<ExhibitPage />} />
          <Route path="/memories" element={<MemoriesPage />} />
          <Route path="/remember" element={<RememberPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/rooms/:roomId" element={<RoomsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/credits" element={<CreditsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
        </Routes>
      </main>
      {immersive ? null : <Footer />}
    </div>
  );
}
