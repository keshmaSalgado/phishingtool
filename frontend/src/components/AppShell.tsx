import {
  Activity,
  ChevronDown,
  Clock3,
  LayoutDashboard,
  LogOut,
  Menu,
  ScanLine,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../auth";

const mainNavigation = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/app/scanner", label: "URL scanner", icon: ScanLine },
  { to: "/app/history", label: "Scan history", icon: Clock3 },
];

export default function AppShell() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  function leave() {
    signOut();
    navigate("/");
  }

  return (
    <div className="app-frame">
      {menuOpen && <button className="mobile-backdrop" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
