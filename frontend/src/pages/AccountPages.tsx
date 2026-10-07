import { ArrowRight, Bell, CircleHelp, KeyRound, LockKeyhole, LogOut, Mail, Shield, SlidersHorizontal, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../auth";

export function ProfilePage() {
  const { user, signOut } = useAuth();
  return (
    <div className="page-stack">
      <div className="page-heading"><div><div className="page-eyebrow"><span className="eyebrow-pulse" /> ACCOUNT</div><h1>Your profile</h1><p>Identity details for your private PhishShield workspace.</p></div></div>
      <section className="account-card panel">
        <div className="account-avatar">{user?.username.slice(0, 1).toUpperCase()}<span className="avatar-online" /></div>
        <div className="account-card-content"><span className="section-kicker">PERSONAL ACCOUNT</span><h2>{user?.username}</h2><p>Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : "—"}</p><div className="account-detail"><UserRound size={15} /><span>Username</span><strong>{user?.username}</strong></div><div className="account-detail"><Mail size={15} /><span>Email address</span><strong>{user?.email}</strong></div><div className="account-detail"><KeyRound size={15} /><span>Authentication</span><strong>Short-lived bearer token</strong></div></div>
        <div className="account-actions"><span className="verified-chip"><Shield size={13} /> ACCOUNT ACTIVE</span><button className="button button-outline" onClick={signOut}><LogOut size={15} /> Sign out</button></div>
      </section>
      <div className="account-footnote"><LockKeyhole size={15} /> Passwords are stored as Argon2 hashes and are never shown in your profile.</div>
    </div>
  );
}

export function SettingsPage() {
  return (
    <div className="page-stack">
      <div className="page-heading"><div><div className="page-eyebrow"><span className="eyebrow-pulse" /> PREFERENCES & PRIVACY</div><h1>Settings</h1><p>How PhishShield handles your URL analyses and account data.</p></div></div>
      <section className="settings-list">
        <article className="settings-card panel"><div className="settings-icon"><LockKeyhole size={18} /></div><div className="settings-copy"><h2>URL privacy</h2><p>Scans use static URL features. The API does not visit the destination. External reputation checks are disabled unless you choose a provider and confirm a specific check.</p><span className="settings-state"><span className="status-dot" /> STATIC BY DEFAULT</span></div></article>
        <article className="settings-card panel"><div className="settings-icon"><SlidersHorizontal size={18} /></div><div className="settings-copy"><h2>Detection model</h2><p>This workspace may use a trained model when a real labeled dataset has been configured by the operator. Otherwise, risk assessments use transparent URL heuristics.</p><span className="settings-state settings-state-neutral"><span /> MODEL STATUS IS SHOWN PER SCAN</span></div></article>
        <article className="settings-card panel"><div className="settings-icon"><Bell size={18} /></div><div className="settings-copy"><h2>Security notifications</h2><p>No email or push notifications are sent. Scan history and dashboard alerts are visible only after you sign in.</p><span className="settings-state settings-state-neutral"><span /> NO NOTIFICATIONS CONFIGURED</span></div></article>
        <article className="settings-card panel"><div className="settings-icon"><CircleHelp size={18} /></div><div className="settings-copy"><h2>Need help?</h2><p>Review how the scanner works and inspect the API documentation for deployment configuration and provider setup.</p><div className="settings-links"><Link to="/">How it works <ArrowRight size={13} /></Link><a href="/docs" target="_blank" rel="noreferrer">API documentation <ArrowRight size={13} /></a></div></div></article>
      </section>
      <div className="settings-disclaimer"><Shield size={15} /><span>A low risk score does not guarantee that a site is safe. HTTPS alone is not a trust signal.</span></div>
    </div>
  );
}
