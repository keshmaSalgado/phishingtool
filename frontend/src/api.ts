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
  return config;
});

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ detail?: string }>(error)) {
    return error.response?.data?.detail ?? "The request failed. Please try again.";
  }
  return "An unexpected error occurred. Please try again.";
}

export const authApi = {
  login: async (email: string, password: string) =>
    (await api.post<AuthResponse>("/auth/login", { email, password })).data,
  register: async (username: string, email: string, password: string) =>
    (await api.post<AuthResponse>("/auth/register", { username, email, password })).data,
  me: async () => (await api.get<User>("/auth/me")).data,
};

export const scannerApi = {
  scan: async (url: string) => (await api.post<Scan>("/scanner/scan", { url })).data,
  get: async (id: string) => (await api.get<Scan>(`/scanner/${id}`)).data,
  history: async (params: Record<string, string | number>) =>
    (await api.get<ScanHistory>("/scanner/history", { params })).data,
  remove: async (id: string) => api.delete(`/scanner/${id}`),
};

export const dashboardApi = {
  stats: async () => (await api.get<DashboardStats>("/dashboard/stats")).data,
  recent: async () => (await api.get<Scan[]>("/dashboard/recent-scans")).data,
  risk: async () => (await api.get<RiskBucket[]>("/dashboard/risk-distribution")).data,
  history: async () => (await api.get<HistoryPoint[]>("/dashboard/scan-history")).data,
};

export const threatApi = {
  check: async (scanId: string, provider: string) =>
    (
      await api.post<ThreatResult>("/threat-intelligence/check", {
        scan_id: scanId,
        provider,
        confirm_external_submission: true,
      })
    ).data,
};
