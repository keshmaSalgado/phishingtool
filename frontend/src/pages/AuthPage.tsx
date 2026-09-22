import { ArrowLeft, ArrowRight, Eye, EyeOff, Shield } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { getErrorMessage } from "../api";
import { useAuth } from "../auth";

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
