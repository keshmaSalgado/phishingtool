import { ArrowLeft, ArrowRight, Eye, EyeOff, Shield } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { getErrorMessage } from "../api";
import { useAuth } from "../auth";
import ThemeToggle from "../components/ThemeToggle";

export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { signIn, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isRegister) await register(username, email, password);
      else await signIn(email, password);
      const state = location.state as { scanUrl?: string } | null;
      navigate(state?.scanUrl ? "/app/scanner" : "/app", { replace: true, state: state?.scanUrl ? { url: state.scanUrl } : undefined });
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <Link className="brand-lockup" to="/"><div className="brand-mark"><img src="/phishing-shield-security-scan.webp" alt="" /></div><div><strong>phishshield</strong><span>AI SECURITY</span></div></Link>
        <div className="auth-story"><div className="auth-kicker"><span className="eyebrow-pulse" /> SECURITY STARTS WITH A SECOND LOOK</div><h1>Know what<br />a URL <span>reveals.</span></h1><p>Static analysis. Clear signals. Your submitted URLs are never opened by the scanner.</p><div className="auth-story-line"><span><Shield size={15} /> Private by default</span><span><span className="status-dot" /> Explainable results</span></div></div>
        <div className="auth-bottom">PHISHSHIELD AI <span>•</span> RESPONSIBLE URL TRIAGE</div>
      </div>
      <div className="auth-right">
        <div className="auth-top-actions"><ThemeToggle /><Link className="back-link" to="/"><ArrowLeft size={15} /> Back to home</Link></div>
        <div className="auth-form-wrap">
          <div className="auth-form-kicker">{isRegister ? "YOUR SECURITY WORKSPACE" : "WELCOME BACK"}</div>
          <h2>{isRegister ? "Create your account" : "Sign in to PhishShield"}</h2>
          <p className="auth-subtitle">{isRegister ? "Set up an account to keep your scan history private." : "Your security workspace is ready when you are."}</p>
          {error && <div className="error-banner" role="alert">{error}</div>}
          <form className="auth-form" onSubmit={submit}>
            {isRegister && <label>Username<input value={username} onChange={(event) => setUsername(event.target.value)} required minLength={3} maxLength={32} pattern="[A-Za-z0-9_.-]+" autoComplete="username" placeholder="security_analyst" /></label>}
            <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={320} autoComplete="email" placeholder="you@company.com" /></label>
            <label>Password<div className="password-input"><input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={isRegister ? 12 : 1} maxLength={128} autoComplete={isRegister ? "new-password" : "current-password"} placeholder={isRegister ? "At least 12 characters" : "Enter your password"} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
            <button className="button button-primary auth-submit" disabled={submitting}>{submitting ? "Please wait…" : isRegister ? "Create account" : "Sign in"} <ArrowRight size={16} /></button>
          </form>
          <div className="auth-switch">{isRegister ? "Already have an account?" : "New to PhishShield?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></div>
          <div className="auth-trust"><Shield size={14} /> Your URLs stay private unless you explicitly request an external reputation check.</div>
        </div>
        <div className="auth-right-footer">By continuing, you agree to use this tool for responsible security analysis.</div>
      </div>
    </div>
  );
}
