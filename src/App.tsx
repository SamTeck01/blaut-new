import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { isAppConfigured } from './config';
import { DemoPage } from './pages/DemoPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { WalletUnavailablePage } from './pages/WalletUnavailablePage';

const WalletApp = lazy(() => import('./WalletApp'));

const WALLET_PATHS = ['/connect', '/dashboard', '/vault', '/shared', '/emergency', '/emergency/learn'];

const WalletRoutes = () => {
  const { pathname } = useLocation();

  if (!WALLET_PATHS.includes(pathname.replace(/\/+$/, ''))) return <NotFoundPage />;
  if (!isAppConfigured) return <WalletUnavailablePage />;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flexCenter text-sm text-muted-foreground" role="status">
          Loading…
        </div>
      }
    >
      <WalletApp />
    </Suspense>
  );
};

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would treat as a cleanup.
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/demo" element={<DemoPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="*" element={<WalletRoutes />} />
      </Routes>
    </Router>
  );
}

export default App;
