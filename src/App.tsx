import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './store/useStore';
import { BottomNav } from './components/ui';
import Onboarding from './screens/Onboarding';
import Home from './screens/Home';
import Calendar from './screens/Calendar';
import Workout from './screens/Workout';
import Library, { ExerciseDetail } from './screens/Library';
import Progress from './screens/Progress';
import Settings from './screens/Settings';
import Why from './screens/Why';

function useTheme() {
  const pref = useStore((s) => s.theme);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const t = pref === 'system' ? (mq.matches ? 'dark' : 'light') : pref;
      document.documentElement.dataset.theme = t;
      const bg = t === 'dark' ? '#0E0F0C' : '#F3F4EF';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [pref]);
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const NAV_ROUTES = ['/', '/kalender', '/oevelser', '/fremskridt'];

function Shell() {
  const hasProfile = useStore((s) => !!s.profile);
  const { pathname } = useLocation();
  if (!hasProfile && pathname !== '/maal') return <Navigate to="/maal" replace />;
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/maal" element={<Onboarding />} />
        <Route path="/kalender" element={<Calendar />} />
        <Route path="/pas/:id" element={<Workout />} />
        <Route path="/oevelser" element={<Library />} />
        <Route path="/oevelse/:id" element={<ExerciseDetail />} />
        <Route path="/fremskridt" element={<Progress />} />
        <Route path="/indstillinger" element={<Settings />} />
        <Route path="/hvorfor" element={<Why />} />
        <Route path="/hvorfor/:key" element={<Why />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {NAV_ROUTES.includes(pathname) && <BottomNav />}
    </>
  );
}

export default function App() {
  useTheme();
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
