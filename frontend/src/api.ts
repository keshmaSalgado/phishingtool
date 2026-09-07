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
  baseURL: "/api",
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("phishshield-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
