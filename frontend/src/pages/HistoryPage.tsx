import { ArrowDownUp, ArrowRight, CalendarDays, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getErrorMessage, scannerApi } from "../api";
import type { Scan, ScanHistory } from "../types";

function Classification({ prediction }: { prediction: Scan["prediction"] }) {
  return <span className={`status-badge badge-${prediction}`}><span />{prediction}</span>;
}

export default function HistoryPage() {
  const [query, setQuery] = useState("");
  const [classification, setClassification] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [history, setHistory] = useState<ScanHistory | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = window.setTimeout(() => {
      const params: Record<string, string | number> = { limit: 50, offset: 0 };
      if (query.trim()) params.q = query.trim();
      if (classification) params.classification = classification;
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      scannerApi.history(params)
        .then((result) => {
          if (active) {
            setHistory(result);
            setError("");
          }
        })
        .catch((requestError: unknown) => {
          if (active) setError(getErrorMessage(requestError));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, classification, startDate, endDate]);

  async function removeScan(scan: Scan) {
    if (!window.confirm(`Delete the scan record for ${scan.normalized_url}?`)) return;
    try {
      await scannerApi.remove(scan.id);
      setHistory((current) => current ? { ...current, items: current.items.filter((item) => item.id !== scan.id), total: Math.max(0, current.total - 1) } : current);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <div className="page-stack">
      <div className="page-heading"><div><div className="page-eyebrow"><span className="eyebrow-pulse" /> PRIVATE WORKSPACE</div><h1>Scan history</h1><p>Search and review the URL analyses saved to your account.</p></div><Link className="button button-primary" to="/app/scanner"><span>＋</span> New scan</Link></div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <section className="panel history-panel">
        <div className="history-toolbar">
          <label className="history-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search URLs…" aria-label="Search scan history" /><kbd>URL</kbd></label>
          <div className="history-filters">
            <label className="select-filter"><ArrowDownUp size={14} /><select value={classification} onChange={(event) => setClassification(event.target.value)} aria-label="Filter by classification"><option value="">All classifications</option><option value="safe">Safe</option><option value="suspicious">Suspicious</option><option value="phishing">Phishing</option></select></label>
            <label className="date-filter"><CalendarDays size={14} /><input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} aria-label="Start date" /></label>
            <span className="date-separator">to</span>
            <label className="date-filter"><CalendarDays size={14} /><input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} aria-label="End date" /></label>
          </div>
        </div>
        <div className="history-summary"><span>{loading ? "Loading scans…" : `${history?.total ?? 0} ${history?.total === 1 ? "scan" : "scans"} found`}</span><span>Only you can see your saved scan history.</span></div>
        {history?.items.length ? <div className="table-scroll"><table className="data-table history-table"><thead><tr><th>Scanned URL</th><th>Classification</th><th>Risk</th><th>Analysis date</th><th aria-label="Actions" /></tr></thead><tbody>{history.items.map((scan) => <tr key={scan.id}><td><Link className="url-cell" to={`/app/scan/${scan.id}`}>{scan.normalized_url}</Link><span className="url-host-sub">{new URL(scan.normalized_url).hostname}</span></td><td><Classification prediction={scan.prediction} /></td><td><span className={`risk-score-inline risk-${scan.risk_category}`}>{scan.risk_score}<small>/100</small></span></td><td className="muted-cell">{new Date(scan.created_at).toLocaleString()}</td><td><div className="row-actions"><Link className="row-arrow" to={`/app/scan/${scan.id}`} aria-label="View scan"><ArrowRight size={15} /></Link><button className="row-delete" onClick={() => removeScan(scan)} aria-label={`Delete scan ${scan.normalized_url}`}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div> : <div className="history-empty"><div className="empty-chart-icon"><Search size={18} /></div><strong>{loading ? "Loading your scan history" : "No matching scans"}</strong><span>{query || classification || startDate || endDate ? "Try changing the search or filters." : "Your URL analysis history will appear here after your first scan."}</span>{!loading && !query && !classification && <Link className="button button-outline button-small" to="/app/scanner">Scan a URL <ArrowRight size={14} /></Link>}</div>}
      </section>
      <div className="history-privacy"><span className="status-dot" /> History is scoped to your account. Deleting a record also deletes its associated threat-check results.</div>
    </div>
  );
}
