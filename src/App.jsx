import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import ReportsPage from './pages/ReportsPage';
import TeamPage from './pages/TeamPage';
import ReposPage from './pages/ReposPage';
import AIPage from './pages/AIPage';
import TasksPage from './pages/TasksPage';
import NotesPage from './pages/NotesPage';
import ChatPage from './pages/ChatPage';
import PublicHomePage from './pages/PublicHomePage';

export default function App() {
  const useHashRouter = String(import.meta.env.VITE_USE_HASH_ROUTER || '').toLowerCase() === 'true';
  const RouterComponent = useHashRouter ? HashRouter : BrowserRouter;
  const baseUrl = import.meta.env.BASE_URL || '/';
  const basename = useHashRouter
    ? undefined
    : (baseUrl === '/' ? undefined : baseUrl.replace(/\/$/, ''));

  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <RouterComponent basename={basename}>
            <Routes>
              <Route path="/" element={<PublicHomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                  <Route path="/app" element={<DashboardPage />} />
                  <Route path="/app/repos" element={<ReposPage />} />
                  <Route path="/app/ai" element={<AIPage />} />
                  <Route path="/app/reports" element={<ReportsPage />} />
                  <Route path="/app/tasks" element={<TasksPage />} />
                  <Route path="/app/notes" element={<NotesPage />} />
                  <Route path="/app/team" element={<TeamPage />} />
                  <Route path="/app/chat" element={<ChatPage />} />
                </Route>
              </Route>
              <Route path="/repos" element={<Navigate to="/app/repos" replace />} />
              <Route path="/ai" element={<Navigate to="/app/ai" replace />} />
              <Route path="/reports" element={<Navigate to="/app/reports" replace />} />
              <Route path="/tasks" element={<Navigate to="/app/tasks" replace />} />
              <Route path="/notes" element={<Navigate to="/app/notes" replace />} />
              <Route path="/team" element={<Navigate to="/app/team" replace />} />
              <Route path="/chat" element={<Navigate to="/app/chat" replace />} />
            </Routes>
          </RouterComponent>
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
