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
import ThemeToggle from "./ThemeToggle";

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
          <div className="brand-mark"><img src="/phishing-shield-security-scan.webp" alt="" /></div>
          <div><strong>phishshield</strong><span>AI SECURITY</span></div>
          <button className="icon-button mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {mainNavigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-status"><span className="status-dot" /> Static analysis active</div>
          <button className="nav-link" onClick={leave}><LogOut size={18} /><span>Sign out</span></button>
          <div className="sidebar-version">PHISHSHIELD AI <span>v0.1.0</span></div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>Security</strong></div>
          <div className="topbar-right">
            <span className="topbar-live"><span className="status-dot" /> SYSTEM OPERATIONAL</span>
            <ThemeToggle />
            <div className="profile-wrap">
              <button className="profile-trigger" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen}>
                <span className="avatar">{user?.username.slice(0, 1).toUpperCase() ?? "U"}</span>
                <span className="profile-name">{user?.username ?? "Account"}</span>
                <ChevronDown size={15} />
              </button>
              {profileOpen && (
                <div className="profile-menu">
                  <NavLink to="/app/profile" onClick={() => setProfileOpen(false)}><UserRound size={15} /> Profile</NavLink>
                  <NavLink to="/app/settings" onClick={() => setProfileOpen(false)}><Settings size={15} /> Settings</NavLink>
                  <button onClick={leave}><LogOut size={15} /> Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
        <footer className="app-footer"><span><Activity size={13} /> Static analysis only — no submitted website is opened.</span><span>PhishShield AI</span></footer>
      </div>
    </div>
  );
}
