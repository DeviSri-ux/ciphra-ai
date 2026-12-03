"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Download,
  HeartHandshake,
  PhoneCall,
  ShieldAlert,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { playPreTapAlertChime } from "@/lib/audio";
import {
  buildPlainEnglishSummary,
  downloadEvidenceReport,
} from "@/lib/forensicReport";
import type { ScanEventResponse } from "@/lib/types";

interface CenterFlashAlertProps {
  event: ScanEventResponse | null;
  open: boolean;
  familyGuardMode?: boolean;
  soundAndHaptics?: boolean;
  onClose: () => void;
  onInspect?: (event: ScanEventResponse) => void;
}

/** Bespoke Animated SVG: Crimson Laser Barrier & Locked Hand/Cursor ("UNTOUCHABLE LINK") */
function UntouchableLaserBarrierGraphic() {
  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      {/* Pulsing Concentric Radar Rings */}
      <motion.div
        animate={{ scale: [0.85, 1.45], opacity: [0.65, 0] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
        className="absolute inset-0 rounded-full border-2 border-[#E11D48]/50"
      />
      <motion.div
        animate={{ scale: [0.9, 1.25], opacity: [0.55, 0] }}
        transition={{ duration: 1.4, delay: 0.4, repeat: Infinity, ease: "easeOut" }}
        className="absolute inset-2 rounded-full border border-[#E11D48]/40"
      />

      <svg viewBox="0 0 96 96" fill="none" className="relative z-10 h-24 w-24" aria-hidden="true">
        <defs>
          <linearGradient id="untouchGlow" x1="12" y1="12" x2="84" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF1F2" />
            <stop offset="100%" stopColor="#FFE4E6" />
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="38" fill="url(#untouchGlow)" stroke="#FECDD3" strokeWidth="2" />
        {/* Locked Pointer / Finger Stopped by Laser Barrier */}
        <path
          d="M42 29V48L36.5 43.5C34.8 42.1 32.3 42.6 31.3 44.5C30.5 46 31 47.9 32.3 49L44 59.5C46 61.3 48.5 62.2 51.2 62.2H57.5C61.6 62.2 65 58.8 65 54.7V41.5C65 39.6 63.4 38 61.5 38C59.6 38 58 39.6 58 41.5V39.5C58 37.6 56.4 36 54.5 36C52.6 36 51 37.6 51 39.5V37.5C51 35.6 49.4 34 47.5 34C46.8 34 46.2 34.2 45.7 34.6V29C45.7 27.1 44.1 25.5 42.2 25.5C40.3 25.5 42 27.1 42 29Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Animated Crimson Laser Intercept Blade */}
        <motion.path
          d="M17 65L79 27"
          stroke="#E11D48"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeDasharray="80"
          initial={{ strokeDashoffset: 60, opacity: 0.7 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        />
        <circle cx="48" cy="46" r="5" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
    </div>
  );
}

/** Bespoke Animated SVG: Emerald Optical Crystal & Precision Checkmark Shield */
function VerifiedOpticalCrystalGraphic() {
  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      <motion.div
        initial={{ scale: 0.7, opacity: 0.8 }}
        animate={{ scale: [0.9, 1.35], opacity: [0.5, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        className="absolute inset-0 rounded-full border-2 border-[#059669]/40"
      />
      <svg viewBox="0 0 96 96" fill="none" className="relative z-10 h-24 w-24" aria-hidden="true">
        <defs>
          <linearGradient id="crystalGrad" x1="16" y1="12" x2="80" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ECFDF5" />
            <stop offset="100%" stopColor="#CCFBF1" />
          </linearGradient>
        </defs>
        <path
          d="M48 12L79 30V66L48 84L17 66V30L48 12Z"
          fill="url(#crystalGrad)"
          stroke="#059669"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M48 20L71 33.5V62.5L48 76L25 62.5V33.5L48 20Z"
          fill="#FFFFFF"
          stroke="#A7F3D0"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <motion.path
          d="M36 48.5L44.5 57L61 40.5"
          stroke="#059669"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="50"
          initial={{ strokeDashoffset: 50 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </svg>
    </div>
  );
}

/** Bespoke Animated SVG: Amber Optical Inspection Prism for Caution */
function CautionInspectionGraphic() {
  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      <svg viewBox="0 0 96 96" fill="none" className="relative z-10 h-24 w-24" aria-hidden="true">
        <path
          d="M48 14L82 74H14L48 14Z"
          fill="#FFFBEB"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M48 37V53" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        <circle cx="48" cy="62" r="2.6" fill="#D97706" />
      </svg>
    </div>
  );
}

export function CenterFlashAlert({
  event,
  open,
  familyGuardMode = false,
  soundAndHaptics = true,
  onClose,
  onInspect,
}: CenterFlashAlertProps) {
  const [muted, setMuted] = useState(false);

  const eventId = event?.id;
  const eventVerdict = event?.verdict;

  useEffect(() => {
    if (!open || !eventId || !eventVerdict || muted || !soundAndHaptics) return;
    const isThreat = eventVerdict === "PHISHING" || eventVerdict === "FORGED_RECEIPT";
    playPreTapAlertChime(isThreat);
    if (isThreat && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate([220, 90, 220]);
      } catch {
        // Ignore vibrate permission blocks
      }
    }
  }, [open, eventId, eventVerdict, muted, soundAndHaptics]);

  if (!event) return null;

  const isThreat = event.verdict === "PHISHING" || event.verdict === "FORGED_RECEIPT";
  const isCaution = event.verdict === "CAUTION";
  const isSafe = event.verdict === "SAFE" || event.verdict === "AUTHENTIC_RECEIPT";
  const summary = buildPlainEnglishSummary(event);

  const heading = isThreat
    ? event.verdict === "FORGED_RECEIPT"
      ? "FORGED RECEIPT • TAMPERING DETECTED"
      : "UNTOUCHABLE LINK • BLOCKED BEFORE TAP"
    : isCaution
    ? "VERIFY BEFORE TAPPING • CAUTION"
    : event.verdict === "AUTHENTIC_RECEIPT"
    ? "AUTHENTIC RECEIPT VERIFIED"
    : "VERIFIED SAFE TO TAP";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key={`flash-modal-${event.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-md p-4"
          onClick={onClose}
        >
          {/* Edge-Glow Burst Flash */}
          <motion.div
            initial={{ opacity: 0.95, scale: 0.9 }}
            animate={{ opacity: 0.25, scale: 1.08 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className={`pointer-events-none fixed inset-0 ${
              isThreat
                ? "shadow-[inset_0_0_120px_rgba(225,29,72,0.55)]"
                : isSafe
                ? "shadow-[inset_0_0_110px_rgba(5,150,105,0.42)]"
                : "shadow-[inset_0_0_110px_rgba(217,119,6,0.42)]"
            }`}
          />

          {/* Centered Pure-White Elevated Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-[92vw] max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border bg-white p-5 sm:p-7 shadow-[0_24px_64px_-12px_rgba(15,23,42,0.28)] ${
              isThreat
                ? "border-[#FDA4AF]"
                : isSafe
                ? "border-[#6EE7B7]"
                : "border-[#FCD34D]"
            }`}
          >
            {/* Top Utility Bar */}
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide ${
                    isThreat
                      ? "bg-[#E11D48] text-white"
                      : isCaution
                      ? "bg-[#D97706] text-white"
                      : "bg-[#059669] text-white"
                  }`}
                >
                  {event.classification_pill}
                </span>
                <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono-tech text-[11px] font-bold text-[#334155]">
                  RISK {event.risk_score}/100 • {event.latency_ms}ms
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? "Unmute chime" : "Mute chime"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9]"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close flash alert"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Bespoke Animated Center Illustration */}
            <div className="mt-5 flex flex-col items-center text-center">
              {isThreat ? (
                <UntouchableLaserBarrierGraphic />
              ) : isCaution ? (
                <CautionInspectionGraphic />
              ) : (
                <VerifiedOpticalCrystalGraphic />
              )}

              <h3
                className={`mt-3 text-lg sm:text-xl font-extrabold tracking-tight ${
                  isThreat
                    ? "text-[#E11D48]"
                    : isCaution
                    ? "text-[#B45309]"
                    : "text-[#059669]"
                }`}
              >
                {heading}
              </h3>

              {isSafe && event.trust_badge && (
                <span className="mt-2 inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#047857]">
                  {event.trust_badge}
                </span>
              )}

              <p className="mt-3 w-full break-all rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 font-mono-tech text-xs font-semibold text-[#0F172A]">
                {event.target_input}
              </p>

              {/* Senior Citizen / Family Guard Mode Enlarged Bilingual Banner */}
              {familyGuardMode && (isThreat || isCaution) && (
                <div
                  className={`mt-4 w-full rounded-2xl border-2 p-4 text-left ${
                    isThreat
                      ? "border-[#E11D48] bg-[#FFF1F2]"
                      : "border-[#D97706] bg-[#FFFBEB]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#9F1239]">
                    <HeartHandshake className="h-4 w-4 shrink-0" />
                    <span>Family Guard Mode • Senior Protection</span>
                  </div>
                  <p className="mt-2 text-base sm:text-lg font-extrabold leading-snug text-[#881337]">
                    {summary.tamilWarningTitle}
                  </p>
                  <p className="mt-1.5 text-sm sm:text-base font-bold leading-relaxed text-[#0F172A]">
                    {summary.tamilWarningBody}
                  </p>
                  <p className="mt-2 border-t border-[#FDA4AF]/70 pt-2 text-sm font-extrabold leading-snug text-[#9F1239]">
                    {summary.englishFamilyBody}
                  </p>
                </div>
              )}

              {/* 3-Point Plain-English Summary Card */}
              <div className="mt-4 w-full rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left space-y-3">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0D9488]">
                    1. What We Found
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm font-semibold leading-relaxed text-[#0F172A]">
                    {summary.whatWeFound}
                  </p>
                </div>
                <div className="border-t border-[#E2E8F0] pt-2.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#4F46E5]">
                    2. Why It Matters
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm leading-relaxed text-[#334155]">
                    {summary.whyItMatters}
                  </p>
                </div>
                <div className="border-t border-[#E2E8F0] pt-2.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#059669]">
                    3. What To Do Next
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm font-semibold leading-relaxed text-[#0F172A]">
                    {summary.whatToDoNext}
                  </p>
                </div>
              </div>

              {/* In-Modal 1930 Cyber-Crime Evidence Snapshot for Threats */}
              {isThreat && (
                <div className="mt-3.5 w-full rounded-2xl border border-[#FECDD3] bg-[#FFF1F2]/75 p-3.5 text-left space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#9F1239]">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>1930 Cyber-Crime Evidence Ready</span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E11D48] px-2 py-0.5 text-[10px] font-extrabold text-white">
                      <PhoneCall className="h-2.5 w-2.5" />
                      Helpline 1930
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono-tech text-[11px] text-[#334155]">
                    <div className="truncate">
                      <span className="text-[#64748B]">IP: </span>
                      <strong className="text-[#0F172A]">{event.server_ip || "Local/Hidden"}</strong>
                    </div>
                    <div className="truncate">
                      <span className="text-[#64748B]">TLD: </span>
                      <strong className="text-[#0F172A]">{event.tld_risk}</strong>
                    </div>
                  </div>
                  <p className="text-[11px] leading-snug text-[#881337]">
                    Report financial fraud immediately by calling <strong>1930</strong> or filing at{" "}
                    <strong>cybercrime.gov.in</strong> with the downloaded evidence file.
                  </p>
                </div>
              )}

              {/* 3 Crisp Warning / Trust Tags */}
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {event.warning_tags.slice(0, 3).map((tag, idx) => (
                  <span
                    key={idx}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      isThreat
                        ? "border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]"
                        : isCaution
                        ? "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                        : "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:flex-wrap sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className={`w-full sm:w-auto rounded-xl px-5 py-2.5 text-xs font-bold transition ${
                  isSafe
                    ? "tactile-btn-primary"
                    : "border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                }`}
              >
                {isSafe ? "Continue" : "Dismiss"}
              </button>

              {isThreat && (
                <button
                  type="button"
                  onClick={() => downloadEvidenceReport(event)}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-[#FDA4AF] bg-[#FFF1F2] px-4 py-2.5 text-xs font-bold text-[#9F1239] transition hover:bg-[#FFE4E6]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Evidence Report</span>
                </button>
              )}

              {onInspect && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspect(event);
                  }}
                  className={`inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold transition ${
                    isThreat
                      ? "bg-[#0F172A] text-white shadow-md hover:bg-[#1E293B]"
                      : "border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
                  }`}
                >
                  <span>{isThreat ? "Inspect 1930 Dossier" : "Inspect Forensics"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
