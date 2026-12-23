import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { ExplorePage } from './pages/ExplorePage';
import { DashboardPage } from './pages/DashboardPage';
import { SkillSwapPage } from './pages/SkillSwapPage';
import { TeammatesPage } from './pages/TeammatesPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { MentorsPage } from './pages/MentorsPage';
import { CampusHelpPage } from './pages/CampusHelpPage';
import { ProfilePage } from './pages/ProfilePage';
import { UniBuddyPage } from './pages/UniBuddyPage';
import { AboutPage } from './pages/AboutPage';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

const WORKSPACE_PREFIXES = [
  '/dashboard',
  '/skillswap',
  '/teammates',
  '/opportunities',
  '/mentors',
  '/campus-help',
  '/profile',
  '/unibuddy',
];

const AppLayout: React.FC = () => {
  const { pathname } = useLocation();
  const isWorkspace = WORKSPACE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  );

  const routes = (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/skillswap" element={<SkillSwapPage />} />
      <Route path="/teammates" element={<TeammatesPage />} />
      <Route path="/opportunities" element={<OpportunitiesPage />} />
      <Route path="/mentors" element={<MentorsPage />} />
      <Route path="/campus-help" element={<CampusHelpPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/profile/:id" element={<ProfilePage />} />
      <Route path="/unibuddy" element={<UniBuddyPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );

  if (isWorkspace) {
    return <AppShell>{routes}</AppShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />
      <main className="flex-1">{routes}</main>
      <Footer />
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <AppLayout />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
