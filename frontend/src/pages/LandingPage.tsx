import { ArrowRight, ChevronRight, Fingerprint, LockKeyhole, Radar, Shield, ShieldAlert, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../auth";
import ThemeToggle from "../components/ThemeToggle";

const capabilities = [
  { icon: Radar, title: "Static URL analysis", text: "Inspect URL structure without opening the destination or exposing your network." },
  { icon: Fingerprint, title: "Explainable signals", text: "See the URL characteristics behind every score, in plain language." },
  { icon: LockKeyhole, title: "Private by default", text: "External reputation checks are optional and require a deliberate confirmation." },
];

export default function LandingPage() {
  const [url, setUrl] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const motionDuration = reduceMotion ? 0 : 0.45;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(user ? "/app/scanner" : "/login", { state: { scanUrl: url } });
  }

  return (
    <div className="landing-page">
      <motion.header className="landing-nav" initial={reduceMotion ? false : { opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionDuration }}>
        <Link className="brand-lockup" to="/"><div className="brand-mark"><img src="/phishing-shield-security-scan.webp" alt="" /></div><div><strong>phishshield</strong><span>AI SECURITY</span></div></Link>
        <nav aria-label="Main navigation"><a href="#how-it-works">How it works</a><a href="#security">Features</a></nav>
        <div className="landing-actions">
          <ThemeToggle />
          {user ? <Link className="button button-outline button-small" to="/app">Open dashboard <ArrowRight size={15} /></Link> : <><Link className="nav-login" to="/login">Log in</Link><Link className="button button-primary button-small" to="/register">Get started <ChevronRight size={15} /></Link></>}
        </div>
      </motion.header>

      <main>
        <section className="hero-section">
          <div className="hero-grid">
            <motion.div className="hero-copy" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionDuration, delay: reduceMotion ? 0 : 0.08 }}>
              <div className="eyebrow"><span className="eyebrow-pulse" /> URL THREAT INTELLIGENCE <span className="eyebrow-rule" /></div>
              <h1>Trust the link.<br /><span>Not the look.</span></h1>
              <p className="hero-lede">Expose suspicious URL patterns before they become a security incident. Clear signals, transparent risk, no destination visits.</p>
              <div className="hero-form-heading">
                <label htmlFor="landing-url">Website URL</label>
                <span>{user ? "Analyze without opening the destination." : "Sign in to run a scan and view your results."}</span>
              </div>
              <form className="hero-scan-form" onSubmit={submit}>
                <div className="input-icon"><ShieldAlert size={18} /></div>
                <input id="landing-url" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com" required maxLength={2048} />
                <button className="button button-primary" type="submit">{user ? "Scan URL" : "Sign in to scan"} <ArrowRight size={16} /></button>
              </form>
              <div className="hero-note"><LockKeyhole size={13} /> Private static analysis <span>•</span> URLs are never opened</div>
              <div className="hero-proof"><div className="proof-avatars"><span><Shield size={14} /></span><span><Fingerprint size={13} /></span><span><Radar size={13} /></span></div><p>Designed for <strong>careful analysis</strong>, not blind certainty.</p></div>
            </motion.div>

            <motion.figure className="hero-visual" initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: motionDuration + 0.15, delay: reduceMotion ? 0 : 0.12 }}>
              <img
                className="hero-art"
                src="/phishing-shield-security-scan.webp"
                alt="A phishing hook and warning sign highlighted by a protective shield and magnifying glass"
                width={1254}
                height={1254}
              />
              <figcaption className="visual-caption"><ShieldCheck size={15} /> STATIC-FIRST PHISHING PROTECTION</figcaption>
            </motion.figure>
          </div>
          <div className="hero-bottom"><span>BUILT FOR RESPONSIBLE URL TRIAGE</span><div><span>Static-first</span><span>Human-readable</span><span>Privacy-conscious</span></div></div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-heading"><span className="section-kicker">A CLEARER WAY TO CHECK</span><h2>Understand the risk.<br /><span>Keep control.</span></h2><p>PhishShield reads URL features locally in the analysis service. A familiar lock icon is not a verdict.</p></div>
          <motion.div className="feature-grid" id="security">
            {capabilities.map(({ icon: Icon, title, text }, index) => <motion.article className="feature-card" key={title} initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: motionDuration, delay: reduceMotion ? 0 : index * 0.08 }} whileHover={reduceMotion ? undefined : { y: -2 }}><div className="feature-card-head"><span className="feature-icon"><Icon size={19} /></span><span className="feature-index">0{index + 1}</span></div><h3>{title}</h3><p>{text}</p></motion.article>)}
          </motion.div>
        </section>

        <motion.section className="cta-section" initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: motionDuration }}><div className="cta-glow" /><div><span className="section-kicker">SEE THE SIGNAL, NOT A GUESS</span><h2>Ready to look closer?</h2><p>Create a private workspace for your URL checks and scan history.</p></div><Link className="button button-primary" to="/register">Create your workspace <ArrowRight size={16} /></Link></motion.section>
      </main>
      <footer className="landing-footer"><Link className="brand-lockup" to="/"><div className="brand-mark"><img src="/phishing-shield-security-scan.webp" alt="" /></div><div><strong>phishshield</strong><span>AI SECURITY</span></div></Link><p>Static analysis supports judgment. It does not guarantee a site is safe.</p><span>© {new Date().getFullYear()} PhishShield AI</span></footer>
    </div>
  );
}
