import { AlertTriangle, ArrowRight, Info, LoaderCircle, LockKeyhole, ScanLine, Shield, Sparkles } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { getErrorMessage, scannerApi } from "../api";

export default function ScannerPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as { url?: string } | null;
  const [url, setUrl] = useState(routeState?.url ?? "");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setScanning(true);
    try {
      const scan = await scannerApi.scan(url);
      navigate(`/app/scan/${scan.id}`, { state: { scan } });
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError));
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><div className="page-eyebrow"><span className="eyebrow-pulse" /> STATIC URL INSPECTION</div><h1>URL scanner</h1><p>Inspect a URL's structure for suspicious patterns before you interact with it.</p></div>
        <div className="scanner-mode"><span className="status-dot" /> STATIC MODE</div>
      </div>

      <section className="scanner-workspace">
        <div className="scanner-form-panel">
          <div className="scanner-panel-icon"><ScanLine size={20} /></div>
          <span className="section-kicker">NEW ANALYSIS</span>
          <h2>Check a URL</h2>
          <p>Paste a complete web address. We examine its text and structure without contacting the destination.</p>
          {error && <div className="error-banner" role="alert"><AlertTriangle size={16} />{error}</div>}
          <form onSubmit={submit} className="scanner-form">
            <label htmlFor="scan-url">Website URL</label>
            <div className="scanner-input-wrap"><input id="scan-url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com/path?query=value" required maxLength={2048} autoComplete="url" /></div>
            <div className="input-hint"><Info size={13} /> If you omit the scheme, HTTPS is assumed for parsing only.</div>
            <button type="submit" className="button button-primary scanner-submit" disabled={scanning || !url.trim()}>{scanning ? <><LoaderCircle className="spin" size={16} /> Analyzing URL…</> : <><ScanLine size={16} /> Scan URL <ArrowRight size={16} /></>}</button>
          </form>
          <div className="privacy-callout"><LockKeyhole size={16} /><div><strong>Private by default</strong><span>Your URL is analyzed as text. It is not opened, fetched, or sent to external reputation services.</span></div></div>
        </div>

        <aside className="scanner-side-panel">
          <div className="side-panel-heading"><span className="panel-icon"><Shield size={16} /></span><div><h3>What we inspect</h3><span>Signals, not assumptions</span></div></div>
          <div className="signal-preview-list">
            <div><span className="signal-preview-number">01</span><div><strong>Hostname structure</strong><span>Subdomains, length, IP address, and encoding.</span></div></div>
            <div><span className="signal-preview-number">02</span><div><strong>URL patterns</strong><span>Credential terms, separators, and parameters.</span></div></div>
            <div><span className="signal-preview-number">03</span><div><strong>Risk explanation</strong><span>Observed features and a readable score breakdown.</span></div></div>
          </div>
          <div className="scanner-warning"><AlertTriangle size={16} /><p>A low score is not a safety guarantee. HTTPS alone never means a site is trustworthy.</p></div>
          <div className="side-panel-footer"><Sparkles size={14} /> External threat checks are optional and require your confirmation.</div>
        </aside>
      </section>

      <section className="scanner-bottom-note"><span className="note-line" /><p>Use this as one signal in your security decision. If unsure, avoid opening the link and verify through a trusted channel.</p><span className="note-line" /></section>
    </div>
  );
}
