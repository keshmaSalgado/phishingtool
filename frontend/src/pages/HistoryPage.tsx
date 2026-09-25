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
