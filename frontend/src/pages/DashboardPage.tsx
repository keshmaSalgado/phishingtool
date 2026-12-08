import { Activity, ArrowRight, ArrowUpRight, CircleAlert, Shield, ShieldCheck, ShieldX, Sparkles, Target } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Area, AreaChart } from "recharts";
import { Link } from "react-router-dom";

import { dashboardApi, getErrorMessage } from "../api";
import type { DashboardStats, HistoryPoint, RiskBucket, Scan } from "../types";

const riskColors: Record<string, string> = {
  low: "var(--safe)",
  medium: "var(--suspicious)",
  high: "var(--phishing)",
  critical: "var(--phishing)",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function StatusBadge({ value }: { value: Scan["prediction"] }) {
  return <span className={`status-badge badge-${value}`}><span />{value}</span>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<Scan[]>([]);
  const [risk, setRisk] = useState<RiskBucket[]>([]);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([dashboardApi.stats(), dashboardApi.recent(), dashboardApi.risk(), dashboardApi.history()])
      .then(([nextStats, nextRecent, nextRisk, nextHistory]) => {
        if (!active) return;
        setStats(nextStats);
        setRecent(nextRecent);
        setRisk(nextRisk);
        setHistory(nextHistory);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError));
      });
    return () => { active = false; };
  }, []);

  const riskData = useMemo(() => ["low", "medium", "high", "critical"].map((category) => ({
    category,
    count: risk.find((bucket) => bucket.category === category)?.count ?? 0,
  })), [risk]);
  const totalRiskScans = riskData.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><div className="page-eyebrow"><span className="eyebrow-pulse" /> SECURITY OVERVIEW</div><h1>Dashboard</h1><p>Understand your recent URL analysis at a glance.</p></div>
        <Link to="/app/scanner" className="button button-primary"><Activity size={16} /> Scan a URL</Link>
      </div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <section className="stat-grid" aria-label="Scan totals">
        <article className="stat-card stat-card-primary"><div className="stat-card-top"><span>Total scans</span><span className="stat-icon"><Target size={17} /></span></div><strong>{stats?.total_scanned ?? "—"}</strong><small>All scans in your workspace</small><div className="stat-sparkline spark-blue"><span /><span /><span /><span /><span /><span /><span /></div></article>
        <article className="stat-card"><div className="stat-card-top"><span>Low risk</span><span className="stat-icon icon-green"><ShieldCheck size={17} /></span></div><strong>{stats?.safe ?? "—"}</strong><small>Heuristic low-risk findings</small><div className="stat-mini-label green-text"><span className="status-dot" />STRUCTURE ONLY</div></article>
        <article className="stat-card"><div className="stat-card-top"><span>Review needed</span><span className="stat-icon icon-amber"><CircleAlert size={17} /></span></div><strong>{stats ? stats.suspicious + stats.phishing : "—"}</strong><small>Suspicious + phishing labels</small><div className="stat-mini-label amber-text"><span className="status-dot" />CHECK DETAILS</div></article>
        <article className="stat-card"><div className="stat-card-top"><span>Phishing signals</span><span className="stat-icon icon-red"><ShieldX size={17} /></span></div><strong>{stats?.phishing ?? "—"}</strong><small>High-risk static assessments</small><div className="stat-mini-label red-text"><span className="status-dot" />DO NOT TRUST BLINDLY</div></article>
      </section>

      <section className="chart-grid">
        <article className="panel chart-panel">
          <div className="panel-heading"><div><h2>Scan activity</h2><p>Recent URL checks in your workspace</p></div><span className="panel-tag"><span className="status-dot" /> LAST 14 DAYS</span></div>
          {history.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={history} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}><defs><linearGradient id="activityFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity={0.2} /><stop offset="95%" stopColor="var(--accent)" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="date" tickFormatter={formatDate} tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text)" }} labelFormatter={(label) => formatDate(String(label))} /><Area type="monotone" dataKey="count" stroke="var(--accent)" strokeWidth={2} fill="url(#activityFill)" activeDot={{ r: 4, fill: "var(--accent)", stroke: "var(--background)" }} /></AreaChart></ResponsiveContainer></div> : <div className="chart-empty"><div className="empty-chart-icon"><Activity size={18} /></div><strong>{stats?.total_scanned ? "No scans in this period" : "Your activity will appear here"}</strong><span>Scan a URL to start building your private history.</span></div>}
        </article>
        <article className="panel risk-panel">
          <div className="panel-heading"><div><h2>Risk distribution</h2><p>Structural rule-score bands</p></div><button className="icon-button" aria-label="Risk score information" title="Risk scores summarize URL features and are not proof of site behavior."><Sparkles size={16} /></button></div>
          <div className="risk-chart-wrap">
            {totalRiskScans ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={riskData} dataKey="count" nameKey="category" innerRadius="67%" outerRadius="91%" paddingAngle={4} stroke="none">{riskData.map((item) => <Cell key={item.category} fill={riskColors[item.category]} />)}</Pie><Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text)" }} formatter={(value, name) => [value, String(name).toUpperCase()]} /></PieChart></ResponsiveContainer> : <div className="risk-empty"><div><Target size={19} /></div><span>No scans yet</span></div>}
            {totalRiskScans > 0 && <div className="risk-center"><strong>{totalRiskScans}</strong><span>SCANS</span></div>}
          </div>
          <div className="risk-legend">{riskData.map((item) => <div key={item.category}><span style={{ background: riskColors[item.category] }} /><span>{item.category}</span><strong>{item.count}</strong></div>)}</div>
        </article>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading"><div><h2>Recent scans</h2><p>Latest URL analyses from your workspace</p></div><Link className="text-link" to="/app/history">View history <ArrowUpRight size={14} /></Link></div>
        {recent.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>URL</th><th>Classification</th><th>Risk score</th><th>Scanned</th><th /></tr></thead><tbody>{recent.map((scan) => <tr key={scan.id}><td><Link to={`/app/scan/${scan.id}`} className="url-cell">{scan.normalized_url}</Link></td><td><StatusBadge value={scan.prediction} /></td><td><span className="score-cell"><span className={`score-dot score-${scan.risk_category}`} />{scan.risk_score}<small>/100</small></span></td><td className="muted-cell">{new Date(scan.created_at).toLocaleString()}</td><td><Link className="row-arrow" to={`/app/scan/${scan.id}`} aria-label="Open scan report"><ArrowRight size={15} /></Link></td></tr>)}</tbody></table></div> : <div className="table-empty"><div className="empty-chart-icon"><Shield size={18} /></div><div><strong>No URL scans yet</strong><span>Run a static analysis and your recent results will show up here.</span></div><Link className="text-link" to="/app/scanner">Start a scan <ArrowRight size={14} /></Link></div>}
      </section>
      <div className="dashboard-footnote"><Sparkles size={14} /><span>Machine-learning confidence, when configured, is not the probability that a website is malicious. Structural signals are not a guarantee of safety.</span></div>
    </div>
  );
}
