import { AlertTriangle, ArrowLeft, ArrowRight, Check, ChevronRight, CircleHelp, ExternalLink, Info, LockKeyhole, Shield, ShieldAlert, ShieldCheck, ShieldX, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import { getErrorMessage, scannerApi, threatApi } from "../api";
import type { Scan, ThreatResult } from "../types";

function PredictionIcon({ prediction }: { prediction: Scan["prediction"] }) {
