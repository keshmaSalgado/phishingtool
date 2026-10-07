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

