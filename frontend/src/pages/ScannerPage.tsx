import { AlertTriangle, ArrowRight, Info, LoaderCircle, LockKeyhole, ScanLine, Shield, Sparkles } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { getErrorMessage, scannerApi } from "../api";

export default function ScannerPage() {
