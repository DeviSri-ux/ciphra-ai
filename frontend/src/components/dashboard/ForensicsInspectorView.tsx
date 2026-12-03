"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Globe,
  Network,
  PhoneCall,
  Route,
  Server,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  DangerBarrierIcon,
  DeepVaultInspectIcon,
  InterceptShieldCoreIcon,
  SculptedIconBadge,
  VerifiedPrismIcon,
} from "@/components/CiphraIcons";
import { downloadEvidenceReport } from "@/lib/forensicReport";
import type { ScanEventResponse } from "@/lib/types";

interface ForensicsInspectorViewProps {
  events: ScanEventResponse[];
  selectedEvent: ScanEventResponse | null;
  onSelectEvent: (event: ScanEventResponse) => void;
  onDeleteEvent: (eventId: string) => void;
}

type FilterMode = "ALL" | "THREATS" | "SAFE" | "RECEIPTS";

export function ForensicsInspectorView({
  events,
  selectedEvent,
  onSelectEvent,
  onDeleteEvent,
}: ForensicsInspectorViewProps) {
  const [filter, setFilter] = useState<FilterMode>("ALL");

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (filter === "THREATS") {
        return e.verdict === "PHISHING" || e.verdict === "FORGED_RECEIPT" || e.verdict === "CAUTION";
      }
      if (filter === "SAFE") {
        return e.verdict === "SAFE" || e.verdict === "AUTHENTIC_RECEIPT";
      }
      if (filter === "RECEIPTS") {
        return e.scan_type === "RECEIPT";
      }
      return true;
    });
  }, [events, filter]);

  const active = selectedEvent ?? filteredEvents[0] ?? null;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Column: Per-User Event History */}
      <div className="tactile-card lg:col-span-5 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3.5">
          <div className="flex items-center gap-2.5">
            <SculptedIconBadge tone="teal" className="!h-9 !w-9 !rounded-xl">
              <DeepVaultInspectIcon className="h-5 w-5" />
            </SculptedIconBadge>
            <div>
              <h2 className="text-sm font-extrabold text-[#0F172A]">My Forensic Vault</h2>
              <p className="text-[11px] text-[#64748B]">
                {events.length} isolated scan record(s)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {(["ALL", "THREATS", "SAFE", "RECEIPTS"] as FilterMode[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                  filter === f
                    ? "bg-[#0D9488] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 max-h-[560px] space-y-2 overflow-y-auto pr-1">
          {filteredEvents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center">
              <p className="text-xs font-bold text-[#475569]">
                No forensic records yet for this filter.
              </p>
              <p className="mt-1 text-[11px] text-[#64748B]">
                Run a Link, QR, UPI, or Receipt scan to populate your isolated audit log.
              </p>
            </div>
          ) : (
            filteredEvents.map((ev) => {
              const isSelected = active?.id === ev.id;
              const isThreat = ev.verdict === "PHISHING" || ev.verdict === "FORGED_RECEIPT";
              const isCaution = ev.verdict === "CAUTION";
              return (
                <div
                  key={ev.id}
                  onClick={() => onSelectEvent(ev)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") onSelectEvent(ev);
                  }}
                  className={`group flex items-start justify-between gap-2 rounded-2xl border p-3 transition cursor-pointer ${
                    isSelected
                      ? "border-[#0D9488] bg-[#F0FDFA]/70 shadow-sm"
                      : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          isThreat
                            ? "bg-[#FFF1F2] text-[#E11D48] border border-[#FECDD3]"
                            : isCaution
                            ? "bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]"
                            : "bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]"
                        }`}
                      >
                        {ev.verdict.replace("_", " ")}
                      </span>
                      <span className="font-mono-tech text-[10px] font-semibold text-[#64748B]">
                        {ev.scan_type} • {ev.latency_ms}ms
                      </span>
                    </div>
                    <p className="mt-1.5 break-all line-clamp-2 font-mono-tech text-xs font-semibold text-[#0F172A]">
                      {ev.target_input}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B] truncate">
                      {ev.classification_pill} • Risk {ev.risk_score}/100
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="Delete event"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteEvent(ev.id);
                    }}
                    className="rounded-lg p-1.5 text-[#94A3B8] opacity-70 hover:bg-[#FFF1F2] hover:text-[#E11D48] hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Infrastructure, Source IP, Redirect & ELA Deep Forensic Detail */}
      <div className="tactile-card lg:col-span-7 rounded-3xl p-4 sm:p-6">
        {!active ? (
          <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
            <SculptedIconBadge tone="indigo">
              <DeepVaultInspectIcon className="h-6 w-6" />
            </SculptedIconBadge>
            <h3 className="mt-3 text-sm font-extrabold text-[#0F172A]">
              Forensic Inspector Ready
            </h3>
            <p className="mt-1 max-w-sm text-xs text-[#64748B]">
              Select any scanned link, UPI intent, QR code, or payment receipt to inspect its server IP, ASN, redirect hops, and plain-English reasoning.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Header Verdict */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1F5F9] pb-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <SculptedIconBadge
                    tone={
                      active.verdict === "PHISHING" || active.verdict === "FORGED_RECEIPT"
                        ? "crimson"
                        : active.verdict === "CAUTION"
                        ? "amber"
                        : "emerald"
                    }
                    className="!h-9 !w-9 !rounded-xl"
                  >
                    {active.verdict === "PHISHING" || active.verdict === "FORGED_RECEIPT" ? (
                      <DangerBarrierIcon className="h-5 w-5" />
                    ) : active.verdict === "CAUTION" ? (
                      <InterceptShieldCoreIcon className="h-5 w-5" />
                    ) : (
                      <VerifiedPrismIcon className="h-5 w-5" />
                    )}
                  </SculptedIconBadge>
                  <h2 className="text-base font-extrabold text-[#0F172A]">
                    {active.classification_pill}
                  </h2>
                  <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-[#334155]">
                    {active.threat_class}
                  </span>
                </div>
                <p className="mt-2.5 break-all rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-tech text-xs text-[#0F172A]">
                  {active.target_input}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-right">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  Risk Score
                </div>
                <div
                  className={`font-mono-tech text-xl font-extrabold ${
                    active.risk_score >= 70
                      ? "text-[#E11D48]"
                      : active.risk_score >= 35
                      ? "text-[#D97706]"
                      : "text-[#059669]"
                  }`}
                >
                  {active.risk_score}/100
                </div>
              </div>
            </div>

            {/* Infrastructure Source Forensics Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <Server className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span>Target Server IP</span>
                </div>
                <div className="mt-1 font-mono-tech text-xs font-bold text-[#0F172A]">
                  {active.server_ip}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <Network className="h-3.5 w-3.5 text-[#4F46E5]" />
                  <span>ASN / Hosting Provider</span>
                </div>
                <div className="mt-1 text-xs font-bold text-[#0F172A]">
                  {active.asn_provider}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <Globe className="h-3.5 w-3.5 text-[#059669]" />
                  <span>Right-Anchored eTLD+1</span>
                </div>
                <div className="mt-1 font-mono-tech text-xs font-bold text-[#0F172A]">
                  {active.etld_plus_one || "N/A"}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  TLD Risk &amp; Lexical Entropy
                </div>
                <div className="mt-1 font-mono-tech text-xs font-bold text-[#0F172A]">
                  {active.tld_risk} • H={active.shannon_entropy}
                </div>
              </div>
            </div>

            {active.redirect_hops.length > 0 && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A]">
                  <Route className="h-4 w-4 text-[#0D9488]" />
                  <span>Redirect &amp; Unroller Hop Chain ({active.redirect_hops.length})</span>
                </div>
                <div className="mt-2.5 space-y-2">
                  {active.redirect_hops.map((hop) => (
                    <div
                      key={hop.step}
                      className="flex flex-col gap-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F0FDFA] font-mono-tech text-[10px] font-bold text-[#0D9488]">
                          {hop.step}
                        </span>
                        <span className="truncate font-mono-tech text-xs text-[#0F172A]">
                          {hop.url}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono-tech text-[10px] font-semibold text-[#64748B]">
                        {hop.status_code ? `HTTP ${hop.status_code}` : hop.note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {active.upi_details && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="text-xs font-extrabold text-[#0F172A]">
                  Parsed NPCI UPI Deep-Link Parameters
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 font-mono-tech text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-[#64748B]">VPA (pa): </span>
                    <strong className="text-[#0F172A]">{active.upi_details.pa || "—"}</strong>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Payee (pn): </span>
                    <strong className="text-[#0F172A]">{active.upi_details.pn || "—"}</strong>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Amount (am): </span>
                    <strong className="text-[#E11D48]">
                      {active.upi_details.am ? `INR ${active.upi_details.am}` : "—"}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {active.receipt_forensics && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-[#0F172A]">
                  <span>ELA Residual Heatmap (Q=90)</span>
                  <span className="font-mono-tech text-[#475569]">
                    Contrast {active.receipt_forensics.ela_block_contrast_ratio}x
                  </span>
                </div>
                <img
                  src={active.receipt_forensics.ela_heatmap_base64}
                  alt="ELA forensic heatmap"
                  className="max-h-60 w-full rounded-xl object-contain bg-[#0F172A]"
                />
              </div>
            )}

            {active.dom_findings.length > 0 && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="text-xs font-extrabold text-[#0F172A]">
                  DOM &amp; Metadata Findings
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-[#334155]">
                  {active.dom_findings.map((d, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Forensic Decision Reason
                </div>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#0F172A]">
                  {active.decision_reason}
                </p>
              </div>
              <div className="border-t border-[#F1F5F9] pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488]">
                  Recommended Action
                </div>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#334155]">
                  {active.prevention_advice}
                </p>
              </div>
            </div>

            {/* In-App 1930 National Cyber-Crime Evidence Dossier for Threats */}
            {(active.verdict === "PHISHING" || active.verdict === "FORGED_RECEIPT") && (
              <div className="rounded-3xl border border-[#FDA4AF] bg-gradient-to-br from-[#FFF1F2] to-white p-5 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E11D48] text-white shadow-sm">
                      <ShieldAlert className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#9F1239]">
                        1930 National Cyber-Crime Evidence Dossier
                      </h3>
                      <p className="text-[11px] text-[#881337]">
                        Structured forensic evidence compiled for Helpline 1930 &amp; cybercrime.gov.in
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadEvidenceReport(active)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E293B]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Evidence Report</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-[#FECDD3] bg-white p-3">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#9F1239]">
                      Threat Type
                    </div>
                    <div className="mt-0.5 font-mono-tech font-bold text-[#0F172A]">
                      {active.threat_class} ({active.classification_pill})
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#FECDD3] bg-white p-3">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#9F1239]">
                      Timestamp (Recorded)
                    </div>
                    <div className="mt-0.5 font-mono-tech font-bold text-[#0F172A]">
                      {active.created_at}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#FECDD3] bg-white p-3 sm:col-span-2">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#9F1239]">
                      Suspicious URL / VPA
                    </div>
                    <div className="mt-0.5 break-all font-mono-tech font-bold text-[#0F172A]">
                      {active.target_input}
                      {active.upi_details?.pa ? ` • VPA: ${active.upi_details.pa}` : ""}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#FECDD3] bg-white p-3">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#9F1239]">
                      Hosting Server IP &amp; ASN
                    </div>
                    <div className="mt-0.5 font-mono-tech font-bold text-[#0F172A]">
                      {active.server_ip} • {active.asn_provider}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#FECDD3] bg-white p-3">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#9F1239]">
                      TLD Risk &amp; ELA Tampering Score
                    </div>
                    <div className="mt-0.5 font-mono-tech font-bold text-[#0F172A]">
                      {active.tld_risk} •{" "}
                      {active.receipt_forensics
                        ? `ELA ${active.receipt_forensics.ela_block_contrast_ratio}x`
                        : "N/A (URL/UPI)"}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#FECDD3] bg-white p-3 sm:col-span-2">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#9F1239]">
                      Unrolled Redirect Chain
                    </div>
                    <div className="mt-0.5 break-all font-mono-tech text-[11px] font-semibold text-[#334155]">
                      {active.redirect_hops.length > 0
                        ? active.redirect_hops.map((h) => `${h.step}. ${h.url}`).join(" -> ")
                        : active.normalized_target}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#FECDD3] bg-white p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#9F1239]">
                    <PhoneCall className="h-3.5 w-3.5" />
                    <span>Reporting Steps: National Helpline 1930 &amp; cybercrime.gov.in</span>
                  </div>
                  <ol className="list-decimal pl-4 text-xs leading-relaxed text-[#334155] space-y-1">
                    <li>
                      Dial <strong>1930</strong> immediately if money was debited or an OTP/PIN was shared to trigger bank-account lien freeze.
                    </li>
                    <li>
                      File an official complaint at <strong>https://cybercrime.gov.in</strong> under Financial Fraud / Cyber Crime.
                    </li>
                    <li>
                      Attach the downloaded Evidence Report along with SMS/WhatsApp sender details and transaction screenshots.
                    </li>
                  </ol>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
