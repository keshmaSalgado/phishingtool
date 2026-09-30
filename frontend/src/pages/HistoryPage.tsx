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
