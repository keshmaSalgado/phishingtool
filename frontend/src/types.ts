export interface User {
  id: string;
  username: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  user: User;
}

export interface Scan {
  id: string;
  original_url: string;
  normalized_url: string;
  prediction: "safe" | "suspicious" | "phishing";
  risk_score: number;
  risk_category: "low" | "medium" | "high" | "critical";
  confidence: number;
  confidence_kind: "heuristic" | "model";
  model_prediction: "safe" | "suspicious" | "phishing" | null;
  model_influences: string[];
  explanation: string;
  extracted_features: Record<string, number>;
  detected_indicators: string[];
  created_at: string;
}

export interface ScanHistory {
  items: Scan[];
  total: number;
  limit: number;
  offset: number;
}

export interface DashboardStats {
  total_scanned: number;
  safe: number;
  suspicious: number;
  phishing: number;
}

export interface RiskBucket {
  category: string;
  count: number;
}

export interface HistoryPoint {
  date: string;
  count: number;
}

export interface ThreatResult {
  provider: string;
  detection_status: string;
  detection_details: Record<string, number | string | boolean | null>;
  checked_at: string;
}
