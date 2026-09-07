import axios from "axios";

import type {
  AuthResponse,
  DashboardStats,
  HistoryPoint,
  RiskBucket,
  Scan,
  ScanHistory,
  ThreatResult,
  User,
} from "./types";

export const api = axios.create({
