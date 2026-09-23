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
