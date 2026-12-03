import type {
  BenchmarkRunResponse,
  PreTapUserSession,
  ScanEventResponse,
  UserStatsResponse,
} from "./types";

export function getApiBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (envUrl !== undefined && envUrl !== "") {
    return envUrl.replace(/\/$/, "");
  }
  // Use same-origin /api/* paths in both local dev (proxied via next.config.mjs rewrite to 127.0.0.1:8000) and Vercel prod
  if (typeof window !== "undefined") {
    return "";
  }
  if (process.env.NODE_ENV === "production") {
    return "";
  }
  return "http://127.0.0.1:8000";
}

function buildAuthHeaders(session?: PreTapUserSession | null): Record<string, string> {
  const headers: Record<string, string> = {};
  if (session?.accessToken) {
    headers["Authorization"] = `Bearer ${session.accessToken}`;
  } else if (session?.userId) {
    headers["X-PreTap-User-Id"] = session.userId;
  }
  return headers;
}

export async function apiDemoLogin(): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/v1/auth/demo`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error("Failed to establish demo session on API server.");
  }
}

export async function apiDemoLogout(): Promise<void> {
  try {
    await fetch(`${getApiBaseUrl()}/api/v1/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // non-fatal on logout
  }
}

export async function apiScanLink(params: {
  target: string;
  scanType?: "LINK" | "UPI" | "QR";
  persist?: boolean;
  allowNetwork?: boolean;
  session?: PreTapUserSession | null;
}): Promise<ScanEventResponse> {
  const res = await fetch(`${getApiBaseUrl()}/api/v1/scan/link`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...buildAuthHeaders(params.session),
    },
    body: JSON.stringify({
      target: params.target,
      scan_type: params.scanType ?? "LINK",
      persist: params.persist ?? true,
      allow_network: params.allowNetwork ?? true,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to scan target link.");
  }
  return (await res.json()) as ScanEventResponse;
}

export async function apiScanReceipt(params: {
  file: File;
  utr?: string;
  persist?: boolean;
  session?: PreTapUserSession | null;
}): Promise<ScanEventResponse> {
  const formData = new FormData();
  formData.append("file", params.file);
  if (params.utr && params.utr.trim()) {
    formData.append("utr", params.utr.trim());
  }
  formData.append("persist", String(params.persist ?? true));

  const res = await fetch(`${getApiBaseUrl()}/api/v1/scan/receipt`, {
    method: "POST",
    credentials: "include",
    headers: {
      ...buildAuthHeaders(params.session),
    },
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to run ELA receipt forensics.");
  }
  return (await res.json()) as ScanEventResponse;
}

export async function apiListEvents(
  session?: PreTapUserSession | null,
  limit = 60
): Promise<ScanEventResponse[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/v1/events?limit=${limit}`, {
    method: "GET",
    credentials: "include",
    headers: buildAuthHeaders(session),
    cache: "no-store",
  });
  if (!res.ok) return [];
  return (await res.json()) as ScanEventResponse[];
}

export async function apiDeleteEvent(
  eventId: string,
  session?: PreTapUserSession | null
): Promise<void> {
  await fetch(`${getApiBaseUrl()}/api/v1/events/${encodeURIComponent(eventId)}`, {
    method: "DELETE",
    credentials: "include",
    headers: buildAuthHeaders(session),
  });
}

export async function apiGetUserStats(
  session?: PreTapUserSession | null
): Promise<UserStatsResponse> {
  const res = await fetch(`${getApiBaseUrl()}/api/v1/stats`, {
    method: "GET",
    credentials: "include",
    headers: buildAuthHeaders(session),
    cache: "no-store",
  });
  if (!res.ok) {
    return {
      user_id: session?.userId || "unknown",
      total_scans: 0,
      safe_count: 0,
      caution_count: 0,
      threat_count: 0,
      forged_receipt_count: 0,
      safe_percentage: 0,
      threat_percentage: 0,
      mean_latency_ms: 0,
    };
  }
  return (await res.json()) as UserStatsResponse;
}

export async function apiRunBenchmark(
  session?: PreTapUserSession | null
): Promise<BenchmarkRunResponse> {
  const res = await fetch(`${getApiBaseUrl()}/api/v1/benchmark/run`, {
    method: "POST",
    credentials: "include",
    headers: buildAuthHeaders(session),
  });
  if (!res.ok) {
    throw new Error("Benchmark execution failed.");
  }
  return (await res.json()) as BenchmarkRunResponse;
}

export async function apiGetLatestBenchmark(
  session?: PreTapUserSession | null
): Promise<BenchmarkRunResponse | null> {
  const res = await fetch(`${getApiBaseUrl()}/api/v1/benchmark/latest`, {
    method: "GET",
    credentials: "include",
    headers: buildAuthHeaders(session),
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as BenchmarkRunResponse | null;
}

export function getBenchmarkExportUrl(
  format: "csv" | "png",
  chart: "comparison" | "ablation" | "latency_fpr" = "comparison"
): string {
  const base = getApiBaseUrl();
  return `${base}/api/v1/benchmark/export?format=${format}&chart=${chart}`;
}
