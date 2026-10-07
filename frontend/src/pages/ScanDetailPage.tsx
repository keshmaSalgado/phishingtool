import { AlertTriangle, ArrowLeft, ArrowRight, Check, ChevronRight, CircleHelp, ExternalLink, Info, LockKeyhole, Shield, ShieldAlert, ShieldCheck, ShieldX, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import { getErrorMessage, scannerApi, threatApi } from "../api";
import type { Scan, ThreatResult } from "../types";

function PredictionIcon({ prediction }: { prediction: Scan["prediction"] }) {
  if (prediction === "phishing") return <ShieldX size={21} />;
  if (prediction === "suspicious") return <ShieldAlert size={21} />;
  return <ShieldCheck size={21} />;
}

function humanizeFeature(key: string) {
  return key.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ScanDetailPage() {
  const { scanId = "" } = useParams();
  const location = useLocation();
  const routeState = location.state as { scan?: Scan } | null;
  const [scan, setScan] = useState<Scan | null>(routeState?.scan?.id === scanId ? routeState.scan : null);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState("");
  const [consent, setConsent] = useState(false);
  const [externalResult, setExternalResult] = useState<ThreatResult | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (scan?.id === scanId) return;
    let active = true;
    scannerApi.get(scanId)
      .then((result) => { if (active) setScan(result); })
      .catch((requestError: unknown) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [scanId, scan?.id]);

  async function confirmExternalCheck() {
    if (!provider || !consent) return;
    setChecking(true);
    setError("");
    try {
      setExternalResult(await threatApi.check(scanId, provider));
      setProvider("");
      setConsent(false);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError));
    } finally {
      setChecking(false);
    }
  }

  if (!scan && !error) return <div className="loading-view"><span className="loading-spinner" /> Loading scan report…</div>;
  if (!scan) return <div className="page-stack"><Link className="back-link" to="/app/history"><ArrowLeft size={15} /> Back to history</Link><div className="error-banner" role="alert">{error}</div></div>;
  const band = scan.risk_category;

  return (
    <div className="page-stack">
      <Link className="back-link" to="/app/history"><ArrowLeft size={15} /> Back to scan history</Link>
      <div className="page-heading report-heading"><div><div className="page-eyebrow"><span className="eyebrow-pulse" /> ANALYSIS REPORT <span className="report-id">ID {scan.id.slice(0, 8).toUpperCase()}</span></div><h1>Security assessment</h1><p>Static analysis of the URL's structure. No destination content was fetched.</p></div><span className="report-date">{new Date(scan.created_at).toLocaleString()}</span></div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <section className={`report-summary summary-${scan.prediction}`}>
        <div className="report-status-icon"><PredictionIcon prediction={scan.prediction} /></div>
        <div className="report-summary-copy"><span className="section-kicker">URL CLASSIFICATION</span><h2>{scan.prediction}</h2><p>{scan.explanation}</p>{scan.model_prediction && scan.model_prediction !== scan.prediction && <div className="model-override-note">Classifier output: <strong>{scan.model_prediction}</strong>. The final label was raised by the more cautious URL-rule assessment.</div>}</div>
        <div className={`risk-score-large risk-${band}`}><span>STRUCTURAL SCORE</span><strong>{scan.risk_score}<small>/100</small></strong><em>{band} risk</em></div>
      </section>

      <section className="report-two-col">
        <article className="panel report-panel">
          <div className="panel-heading"><div><h2>Why this result?</h2><p>Observed URL characteristics for this assessment</p></div><CircleHelp size={17} className="muted-icon" /></div>
          {scan.detected_indicators.length ? <ul className="indicator-list">{scan.detected_indicators.map((indicator) => <li key={indicator}><span className="indicator-check"><AlertTriangle size={14} /></span><span>{indicator}</span></li>)}</ul> : <div className="no-indicators"><Check size={16} /><span>No listed suspicious structural indicators were detected. This does not confirm the destination is safe.</span></div>}
          <div className="explanation-footnote"><Info size={14} /><span>{scan.confidence_kind === "model" ? "The configured model classifies extracted URL features. Its confidence score is not the probability that a website is malicious." : "This result uses transparent structural heuristics, not a trained model or external reputation database."}</span></div>
        </article>
        <article className="panel confidence-panel">
          <div className="panel-heading"><div><h2>{scan.confidence_kind === "model" ? "Classifier confidence" : "Heuristic strength"}</h2><p>Confidence type: {scan.confidence_kind}</p></div><Sparkles size={17} className="muted-icon" /></div>
          <div className="confidence-value">{Math.round(scan.confidence * 100)}<span>%</span></div>
          <div className="confidence-bar"><span style={{ width: `${Math.min(100, Math.max(0, scan.confidence * 100))}%` }} /></div>
          <div className="confidence-disclaimer"><Info size={14} /><p>{scan.confidence_kind === "model" ? `Confidence describes the classifier's ${scan.model_prediction ?? "model"} output. It is not the probability the URL is malicious; static rules can raise the final label.` : "This is a heuristic strength indicator, not an ML probability and not a guarantee of safety."}</p></div>
        </article>
      </section>

      <section className="panel features-panel">
        <div className="panel-heading"><div><h2>Extracted URL features</h2><p>Values provided to the static assessment pipeline</p></div><span className="feature-count">{Object.keys(scan.extracted_features).length} FEATURES</span></div>
        <div className="feature-grid-values">{Object.entries(scan.extracted_features).map(([name, value]) =>         <div className="feature-value" key={name}><span>{humanizeFeature(name)}</span><strong>{["uses_https", "uses_ip_address", "uses_private_ip", "uses_local_hostname", "has_at_symbol", "uses_shortener", "suspicious_extension"].includes(name) ? (value ? "Yes" : "No") : value}</strong></div>)}</div>
      </section>

      {scan.confidence_kind === "model" && <section className="panel model-sensitivity-panel">
        <div className="panel-heading"><div><h2>Local model sensitivity</h2><p>One-feature counterfactuals for the classifier's {scan.model_prediction ?? "predicted"} output</p></div><Sparkles size={17} className="muted-icon" /></div>
        {scan.model_influences.length ? <ul className="model-influence-list">{scan.model_influences.map((influence) => <li key={influence}><span className="influence-mark"><ArrowRight size={13} /></span><span>{influence}</span></li>)}</ul> : <div className="no-indicators"><Info size={15} /><span>No individual non-zero feature changed the classifier score by at least 1 percentage point in this check.</span></div>}
        <div className="explanation-footnote"><Info size={14} /><span>Each listed value was set to 0 while holding other inputs fixed. This sensitivity check can miss feature interactions and is not a causal explanation.</span></div>
      </section>}

      <section className="panel threat-panel">
        <div className="panel-heading"><div><h2>Optional threat intelligence</h2><p>Separate from the PhishShield static assessment above</p></div><span className="optional-badge">OPT-IN</span></div>
