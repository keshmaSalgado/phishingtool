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
