import { Suspense, lazy, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import './styles/dashboard.css';
import { Toaster } from './components/ui/toaster';
import { DataProvider } from './context/DataContext';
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
const pageFallback = <main id="main" tabIndex={-1} className="min-h-screen outline-none" />;

/**
 * The whole Nutrition Dashboard. App.js loads it with React.lazy for /nutrition-dashboard/*.
 * The spreadsheet and PDF code load when a visitor clicks a button that needs them.
 * The nf-dashboard class scopes every dashboard style. See tailwind.dashboard.config.js.
 */
export default function Dashboard() {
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
