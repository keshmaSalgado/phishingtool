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
