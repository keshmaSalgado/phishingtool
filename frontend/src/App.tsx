import { lazy, Suspense } from "react";
import { Activity } from "lucide-react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./auth";
import AppShell from "./components/AppShell";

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
