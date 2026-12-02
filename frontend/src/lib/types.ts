export type VerdictType =
  | "SAFE"
  | "CAUTION"
  | "PHISHING"
  | "AUTHENTIC_RECEIPT"
  | "FORGED_RECEIPT";

export type ScanType = "LINK" | "UPI" | "QR" | "RECEIPT";

export interface RedirectHop {
  step: number;
  url: string;
  status_code?: number | null;
  note: string;
}

export interface UpiDetails {
  pa: string;
  pn: string;
  am: string;
  mc: string;
  tn: string;
  cu: string;
  tr: string;
  lure_keywords_found: string[];
  is_personal_vpa: boolean;
}

export interface ReceiptForensicsData {
  filename: string;
  image_width: number;
  image_height: number;
  image_format: string;
  utr_input?: string | null;
  utr_valid?: boolean | null;
  utr_note: string;
  ela_mean_residual: number;
  ela_max_block_residual: number;
  ela_block_contrast_ratio: number;
  ela_high_residual_pct: number;
  exif_software_detected?: string | null;
  exif_findings: string[];
  ela_heatmap_base64: string;
}

export interface ScanEventResponse {
  id: string;
  user_id: string;
  scan_type: ScanType;
  target_input: string;
  normalized_target: string;
  etld_plus_one: string;
  verdict: VerdictType;
  threat_class: string;
  classification_pill: string;
  risk_score: number;
  latency_ms: number;
  server_ip: string;
  asn_provider: string;
  tld_risk: string;
  shannon_entropy: number;
  redirect_hops: RedirectHop[];
  dom_findings: string[];
  warning_tags: string[];
  trust_badge?: string | null;
  decision_reason: string;
  prevention_advice: string;
  upi_details?: UpiDetails | null;
  receipt_forensics?: ReceiptForensicsData | null;
  created_at: string;
}

export interface UserStatsResponse {
  user_id: string;
  total_scans: number;
  safe_count: number;
  caution_count: number;
  threat_count: number;
  forged_receipt_count: number;
  safe_percentage: number;
  threat_percentage: number;
  mean_latency_ms: number;
}

export interface ModelEvaluationMetric {
  model_name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  fpr: number;
  mean_latency_ms: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export interface AblationMetric {
  variant: string;
  accuracy: number;
  f1_score: number;
  fpr: number;
  mean_latency_ms: number;
  delta_f1: number;
}

export interface DatasetBreakdown {
  c0_official_gov_bank: number;
  c1_benign_collab_edu: number;
  c2_zeroday_gov_spoof: number;
  c3_upi_intents: number;
  c3_payment_receipts: number;
}

export interface BenchmarkRunResponse {
  id: string;
  user_id: string;
  total_samples: number;
  dataset_breakdown: DatasetBreakdown;
  model_metrics: ModelEvaluationMetric[];
  ablation_study: AblationMetric[];
  created_at: string;
  summary_highlights: {
    pretap_f1?: number;
    pretap_fpr?: number;
    pretap_accuracy?: number;
    pretap_latency_ms?: number;
    f1_gain_over_best_baseline?: number;
  };
}

export interface PreTapUserSession {
  userId: string;
  email: string;
  mode: "supabase" | "demo";
  accessToken?: string;
}
