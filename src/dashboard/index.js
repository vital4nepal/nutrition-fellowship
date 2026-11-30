import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import './styles/dashboard.css';
import './styles/tabs-fix.css';
import { Toaster } from './components/ui/toaster';
import { Toaster as Sonner } from './components/ui/sonner';
import { TooltipProvider } from './components/ui/tooltip';
import { DataProvider } from './context/DataContext';
import { PortalContainer } from './lib/portal';
import Navbar from './components/Layout/Navbar';
import Index from './pages/Index';
import Output from './pages/Output';
import Impact from './pages/Impact';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import Chat from './pages/Chat';
import About from './pages/About';
import DataImport from './pages/DataImport';
import TechnicalSpecs from './pages/TechnicalSpecs';
import N4GDashboard from './pages/N4GDashboard';

/**
 * The whole Nutrition Dashboard. App.js loads it with React.lazy for /nutrition-dashboard/*,
 * so its charts, spreadsheet and PDF code stay out of the main bundle.
 * The nf-dashboard class scopes every dashboard style. See tailwind.dashboard.config.js.
 */
export default function Dashboard() {
  const [root, setRoot] = useState(null);

  return (
    <DataProvider>
      <TooltipProvider>
        <PortalContainer.Provider value={root}>
          <div ref={setRoot} className="nf-dashboard">
            <Toaster />
            <Sonner />
            <Navbar />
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
          </div>
        </PortalContainer.Provider>
      </TooltipProvider>
    </DataProvider>
  );
}
