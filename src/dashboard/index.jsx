import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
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

/** Gives the title of a new page to the live region. It sits beside the lazy page, so it waits for that page. */
function AnnounceTitle({ region, announced }) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (announced.current !== pathname) {
      announced.current = pathname;
      region.current.textContent = document.title;
    }
  }, [pathname, region, announced]);
  return null;
}

function Dashboard({ region, announced }) {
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
            <AnnounceTitle region={region} announced={announced} />
          </Suspense>
        </div>
      </PortalContainer.Provider>
    </DataProvider>
  );
}

// The dashboard changes page without a page load, so it does what the browser does for the other pages:
// a new page starts at the top, and the focus moves to it. On Back and Forward the browser restores the scroll.
function usePageStart(pathname) {
  const navigationType = useNavigationType();
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current === pathname) {
      return;
    }
    previous.current = pathname;
    if (navigationType !== 'POP') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, navigationType]);
}

function Guarded() {
  const { pathname } = useLocation();
  const region = useRef(null);
  // The browser itself reads the title of the first page.
  const announced = useRef(pathname);
  usePageStart(pathname);
  return (
    <>
      <ErrorBoundary pathname={pathname}>
        <Dashboard region={region} announced={announced} />
      </ErrorBoundary>
      <div ref={region} role="status" className="sr-only" />
    </>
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
