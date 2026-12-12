import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import Sidebar from './components/Sidebar';
import MobileHeader from './components/MobileHeader';
import ToastContainer from './components/Toast';
import ProjectModal from './components/ProjectModal';
import CertificateModal from './components/CertificateModal';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import CareerPage from './pages/CareerPage';
import ProjectsPage from './pages/ProjectsPage';
import AchievementsPage from './pages/AchievementsPage';
import DonatePage from './pages/DonatePage';
import ContactPage from './pages/ContactPage';

function PortfolioApp() {
  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    const valid = ['home', 'about', 'career', 'projects', 'achievements', 'donate', 'contact'];
    return valid.includes(hash) ? hash : 'home';
  });

  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);

  // Sync activeTab with URL hash
  useEffect(() => {
    window.location.hash = activeTab;
    const mainEl = document.getElementById('main-content');
    if (mainEl) mainEl.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      const valid = ['home', 'about', 'career', 'projects', 'achievements', 'donate', 'contact'];
      if (valid.includes(hash)) {
        setActiveTab(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const renderActivePage = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomePage
            setActiveTab={setActiveTab}
            setSelectedProject={setSelectedProject}
            setSelectedCert={setSelectedCert}
          />
        );
      case 'about':
        return <AboutPage />;
      case 'career':
        return <CareerPage />;
      case 'projects':
        return (
          <ProjectsPage
            setSelectedProject={setSelectedProject}
          />
        );
      case 'achievements':
        return (
          <AchievementsPage
            setSelectedCert={setSelectedCert}
          />
        );
      case 'donate':
        return <DonatePage />;
      case 'contact':
        return <ContactPage />;
      default:
        return (
          <HomePage
            setActiveTab={setActiveTab}
            setSelectedProject={setSelectedProject}
            setSelectedCert={setSelectedCert}
          />
        );
    }
  };

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col lg:h-screen lg:max-h-screen lg:overflow-hidden font-en">
      {/* Mobile Top Header */}
      <MobileHeader activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Layout Container (Max-W-7xl, 2 columns on lg) */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-2 sm:px-4 lg:h-full lg:min-h-0 lg:flex-row lg:gap-5 lg:px-12">
        {/* Desktop Left Sidebar (w-1/5) */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main
          id="main-content"
          className="w-full flex-1 transition-all duration-300 lg:h-full lg:min-h-0 lg:w-4/5 lg:overflow-y-auto lg:pt-4 scrollbar-none"
        >
          <div className="p-4 sm:mt-0 sm:p-8 lg:ps-6 lg:pe-12 mt-0 pt-2 sm:pt-4">
            <div key={activeTab} className="page-transition-enter">
              {renderActivePage()}
            </div>
          </div>
        </main>
      </div>

      {/* Global Modals */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}

      {selectedCert && (
        <CertificateModal
          certificate={selectedCert}
          onClose={() => setSelectedCert(null)}
        />
      )}

      {/* Global Toast Container */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <PortfolioApp />
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
