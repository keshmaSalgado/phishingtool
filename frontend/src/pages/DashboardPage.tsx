import { Activity, ArrowRight, ArrowUpRight, CircleAlert, Shield, ShieldCheck, ShieldX, Sparkles, Target } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Area, AreaChart } from "recharts";
import { Link } from "react-router-dom";

import { dashboardApi, getErrorMessage } from "../api";
import type { DashboardStats, HistoryPoint, RiskBucket, Scan } from "../types";

const riskColors: Record<string, string> = {
  low: "#10B981",
  medium: "#F59E0B",
  high: "#EF4444",
  critical: "#EF4444",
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
