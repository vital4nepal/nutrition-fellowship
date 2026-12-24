import { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import './styles/dashboard.css';
import ErrorBoundary from '../components/ErrorBoundary';
import { useLanguage } from '../i18n/index.js';
import { Toaster } from './components/ui/toaster';
import { DataProvider } from './context/DataContext';
import { BASE } from './lib/paths';
import { PortalContainer } from './lib/portal';
import SubNav from './components/layout/SubNav';

// Each page loads on demand, so a text page does not download the charts.
const Index = lazy(() => import('./pages/Index'));
const Output = lazy(() => import('./pages/Output'));
const Impact = lazy(() => import('./pages/Impact'));
const Profile = lazy(() => import('./pages/Profile'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Chat = lazy(() => import('./pages/Chat'));
const About = lazy(() => import('./pages/About'));
const DataImport = lazy(() => import('./pages/DataImport'));
const TechnicalSpecs = lazy(() => import('./pages/TechnicalSpecs'));
const N4GDashboard = lazy(() => import('./pages/N4GDashboard'));

// One screen tall, so the footer stays below the fold while a page loads.
const pageFallback = <div className="min-h-screen" />;

function Dashboard() {
  // The navbar switch re-renders the dashboard in place, so imported data stays.
  useLanguage();
  const [root, setRoot] = useState(null);

  return (
    <DataProvider>
      <PortalContainer.Provider value={root}>
        <div ref={setRoot} className="nf-dashboard">
          <Toaster />
          <SubNav />
          <Suspense fallback={pageFallback}>
            <Routes>
              <Route index element={<Index />} />
              <Route path="output" element={<Output />} />
              <Route path="impact" element={<Impact />} />
              <Route path="about" element={<About />} />
              <Route path="profile" element={<Profile />} />
              <Route path="chat" element={<Chat />} />
              <Route path="data-import" element={<DataImport />} />
              <Route path="technical-specs" element={<TechnicalSpecs />} />
              <Route path="n4g-dashboard" element={<N4GDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
      </PortalContainer.Provider>
    </DataProvider>
  );
}

function Guarded() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary pathname={pathname}>
      <Dashboard />
    </ErrorBoundary>
  );
}

/**
 * The whole Nutrition Dashboard, one Astro island for /nutrition-dashboard/*.
 * The spreadsheet and PDF code load when a visitor clicks a button that needs them.
 * The nf-dashboard class scopes every dashboard style. See tailwind.dashboard.config.js.
 */
export default function DashboardApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={`${BASE}/*`} element={<Guarded />} />
      </Routes>
    </BrowserRouter>
  );
}
