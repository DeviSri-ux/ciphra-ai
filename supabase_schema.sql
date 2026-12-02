-- ============================================================================
-- PreTap AI — Supabase PostgreSQL Schema with Strict Per-User RLS Isolation
-- ============================================================================
-- Run this SQL in your Supabase SQL Editor to initialize tables and policies.
-- Every scan event and receipt forensic record is isolated per user_id so each
-- logged-in user sees only their own Safe vs. Threat percentages and counts.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Link, UPI, QRishing & Payment Receipt Forensic Events Table
CREATE TABLE IF NOT EXISTS public.pretap_scan_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  scan_type TEXT NOT NULL CHECK (scan_type IN ('LINK', 'UPI', 'QR', 'RECEIPT')),
  target_input TEXT NOT NULL,
  normalized_target TEXT,
  etld_plus_one TEXT,
  verdict TEXT NOT NULL CHECK (verdict IN ('SAFE', 'CAUTION', 'PHISHING', 'AUTHENTIC_RECEIPT', 'FORGED_RECEIPT')),
  threat_class TEXT NOT NULL,
  classification_pill TEXT NOT NULL,
  risk_score INTEGER NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
  latency_ms DOUBLE PRECISION NOT NULL DEFAULT 0.0,
  server_ip TEXT,
  asn_provider TEXT,
  tld_risk TEXT,
  shannon_entropy DOUBLE PRECISION,
  redirect_hops JSONB NOT NULL DEFAULT '[]'::jsonb,
  dom_findings JSONB NOT NULL DEFAULT '[]'::jsonb,
  warning_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  trust_badge TEXT,
  decision_reason TEXT NOT NULL,
  prevention_advice TEXT NOT NULL,
  receipt_forensics JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pretap_events_user_created
  ON public.pretap_scan_events (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pretap_events_user_verdict
  ON public.pretap_scan_events (user_id, verdict);

-- 2. IEEE Research Benchmark Runs Table (per user / workspace)
CREATE TABLE IF NOT EXISTS public.pretap_benchmark_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  total_samples INTEGER NOT NULL DEFAULT 1000,
  dataset_breakdown JSONB NOT NULL,
  model_metrics JSONB NOT NULL,
  ablation_study JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pretap_benchmark_user_created
  ON public.pretap_benchmark_runs (user_id, created_at DESC);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.pretap_scan_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pretap_benchmark_runs ENABLE ROW LEVEL SECURITY;

-- 4. Strict Per-User Policies for Authenticated Supabase Users
DROP POLICY IF EXISTS "Users can view own scan events" ON public.pretap_scan_events;
CREATE POLICY "Users can view own scan events"
  ON public.pretap_scan_events
  FOR SELECT
  USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users can insert own scan events" ON public.pretap_scan_events;
CREATE POLICY "Users can insert own scan events"
  ON public.pretap_scan_events
  FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users can delete own scan events" ON public.pretap_scan_events;
CREATE POLICY "Users can delete own scan events"
  ON public.pretap_scan_events
  FOR DELETE
  USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users can view own benchmark runs" ON public.pretap_benchmark_runs;
CREATE POLICY "Users can view own benchmark runs"
  ON public.pretap_benchmark_runs
  FOR SELECT
  USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users can insert own benchmark runs" ON public.pretap_benchmark_runs;
CREATE POLICY "Users can insert own benchmark runs"
  ON public.pretap_benchmark_runs
  FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

-- 5. Per-User Summary Aggregation View / Function
CREATE OR REPLACE FUNCTION public.get_user_pretap_stats(p_user_id TEXT)
RETURNS TABLE (
  total_scans BIGINT,
  safe_count BIGINT,
  caution_count BIGINT,
  threat_count BIGINT,
  forged_receipt_count BIGINT,
  safe_percentage DOUBLE PRECISION,
  threat_percentage DOUBLE PRECISION,
  mean_latency_ms DOUBLE PRECISION
)
LANGUAGE SQL
SECURITY INVOKER
AS $$
  SELECT
    COUNT(*)::BIGINT AS total_scans,
    COUNT(*) FILTER (WHERE verdict IN ('SAFE', 'AUTHENTIC_RECEIPT'))::BIGINT AS safe_count,
    COUNT(*) FILTER (WHERE verdict = 'CAUTION')::BIGINT AS caution_count,
    COUNT(*) FILTER (WHERE verdict IN ('PHISHING', 'FORGED_RECEIPT'))::BIGINT AS threat_count,
    COUNT(*) FILTER (WHERE verdict = 'FORGED_RECEIPT')::BIGINT AS forged_receipt_count,
    CASE WHEN COUNT(*) = 0 THEN 0.0
         ELSE ROUND((COUNT(*) FILTER (WHERE verdict IN ('SAFE', 'AUTHENTIC_RECEIPT'))::NUMERIC / COUNT(*)) * 100, 1)::DOUBLE PRECISION
    END AS safe_percentage,
    CASE WHEN COUNT(*) = 0 THEN 0.0
         ELSE ROUND((COUNT(*) FILTER (WHERE verdict IN ('PHISHING', 'FORGED_RECEIPT'))::NUMERIC / COUNT(*)) * 100, 1)::DOUBLE PRECISION
    END AS threat_percentage,
    COALESCE(ROUND(AVG(latency_ms)::NUMERIC, 2), 0.0)::DOUBLE PRECISION AS mean_latency_ms
  FROM public.pretap_scan_events
  WHERE user_id = p_user_id;
$$;
