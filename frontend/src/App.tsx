import { lazy, Suspense } from "react";
import { Activity } from "lucide-react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./auth";
import AppShell from "./components/AppShell";
import { ThemeProvider } from "./theme";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/AuthPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const HistoryPage = lazy(() => import("./pages/HistoryPage"));
const ScanDetailPage = lazy(() => import("./pages/ScanDetailPage"));
const ScannerPage = lazy(() => import("./pages/ScannerPage"));
const ProfilePage = lazy(() =>
  import("./pages/AccountPages").then((module) => ({ default: module.ProfilePage })),
);
const SettingsPage = lazy(() =>
  import("./pages/AccountPages").then((module) => ({ default: module.SettingsPage })),
);

function ProtectedLayout() {
  const { user, loading, sessionError } = useAuth();
  if (loading) return <div className="loading-view"><span className="loading-spinner" /> Loading your workspace…</div>;
  if (sessionError) return <div className="loading-view"><div className="auth-gate"><Activity size={20} /><strong>Could not verify your session</strong><span>{sessionError}</span><a className="button button-outline button-small" href="/login">Sign in again</a></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <AppShell />;
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-view"><span className="loading-spinner" /> Loading…</div>;
  return user ? <Navigate to="/app" replace /> : children;
}

function AppRoutes() {
  return (
    <Suspense fallback={<div className="loading-view"><span className="loading-spinner" /> Loading page…</div>}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicOnly><LoginPage mode="login" /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><LoginPage mode="register" /></PublicOnly>} />
        <Route path="/app" element={<ProtectedLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="scanner" element={<ScannerPage />} />
          <Route path="scan/:scanId" element={<ScanDetailPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return <ThemeProvider><BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter></ThemeProvider>;
}
