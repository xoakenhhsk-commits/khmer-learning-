import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import HomePage from './app/page';
import LoginPage from './app/login/page';
import RegisterPage from './app/register/page';
import LearnPage from './app/learn/page';
import AdminLoginPage from './app/admin/page';
import AdminDashboard from './app/admin/dashboard/page';
import VocabularyPage from './app/vocabulary/page';
import LeaderboardPage from './app/leaderboard/page';
import StatsPage from './app/stats/page';
import ProfilePage from './app/profile/page';
import AlphabetPage from './app/alphabet/page';
import LessonsPage from './app/lessons/page';
import LessonPage from './app/lessons/[id]/page';
import StoriesPage from './app/stories/page';
import StoryDetailPage from './app/stories/[id]/page';
import OnlineGamePage from './app/game/page';
import { DevicePrompt } from './components/DevicePrompt';
import { useStore } from './store/useStore';
import { useEffect, ReactNode } from 'react';

function RequireAuth({ children }: { children: ReactNode }) {
  const user = useStore((state) => state.user);
  const logout = useStore((state) => state.logout);
  const location = useLocation();

  useEffect(() => {
    if (user && user.id === 'demo-1') {
      logout();
    }
  }, [user, logout]);

  if (!user || user.id === 'demo-1') {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}

function App() {
  const deviceOS = useStore((state) => state.deviceOS);

  useEffect(() => {
    // Remove old classes
    document.body.classList.remove('device-ios', 'device-android', 'device-desktop', 'device-auto');
    // Add new class
    document.body.classList.add(`device-${deviceOS}`);
  }, [deviceOS]);

  return (
    <Router>
      <Routes>
        {/* Public Auth & Admin routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/admin" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        {/* Protected Web App routes (must log in) */}
        <Route path="/" element={<RequireAuth><HomePage /></RequireAuth>} />
        <Route path="/learn" element={<RequireAuth><LearnPage /></RequireAuth>} />
        <Route path="/vocabulary" element={<RequireAuth><VocabularyPage /></RequireAuth>} />
        <Route path="/alphabet" element={<RequireAuth><AlphabetPage /></RequireAuth>} />
        <Route path="/leaderboard" element={<RequireAuth><LeaderboardPage /></RequireAuth>} />
        <Route path="/stats" element={<RequireAuth><StatsPage /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/lessons" element={<RequireAuth><LessonsPage /></RequireAuth>} />
        <Route path="/lessons/:id" element={<RequireAuth><LessonPage /></RequireAuth>} />
        <Route path="/stories" element={<RequireAuth><StoriesPage /></RequireAuth>} />
        <Route path="/stories/:id" element={<RequireAuth><StoryDetailPage /></RequireAuth>} />
        <Route path="/game" element={<RequireAuth><OnlineGamePage /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <DevicePrompt />
    </Router>
  );
}

export default App;
