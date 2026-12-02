"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  DangerBarrierIcon,
  InterceptShieldCoreIcon,
  SculptedIconBadge,
  VerifiedPrismIcon,
} from "@/components/SculptedIcons";
import type { ScanEventResponse } from "@/lib/types";

interface PreTapAlertBannerProps {
  event: ScanEventResponse | null;
  onInspect?: (event: ScanEventResponse) => void;
}

export function PreTapAlertBanner({ event, onInspect }: PreTapAlertBannerProps) {
  if (!event) return null;

  const isThreat = event.verdict === "PHISHING" || event.verdict === "FORGED_RECEIPT";
  const isCaution = event.verdict === "CAUTION";
  const isSafe = event.verdict === "SAFE" || event.verdict === "AUTHENTIC_RECEIPT";

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={event.id}
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className={`tactile-card overflow-hidden rounded-2xl border ${
          isThreat
            ? "border-[#FDA4AF]"
            : isCaution
            ? "border-[#FCD34D]"
            : "border-[#A7F3D0]"
        }`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 ${
            isThreat
              ? "border-[#FFE4E6] bg-[#FFF1F2]/70"
              : isCaution
              ? "border-[#FEF3C7] bg-[#FFFBEB]/70"
              : "border-[#D1FAE5] bg-[#ECFDF5]/70"
          }`}
        >
          <div className="flex items-center gap-3">
            <SculptedIconBadge
              tone={isThreat ? "crimson" : isCaution ? "amber" : "emerald"}
              className="!h-9 !w-9 !rounded-xl"
            >
              {isThreat ? (
                <DangerBarrierIcon className="h-5 w-5" />
              ) : isCaution ? (
                <InterceptShieldCoreIcon className="h-5 w-5" />
              ) : (
                <VerifiedPrismIcon className="h-5 w-5" />
              )}
            </SculptedIconBadge>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  isThreat
                    ? "text-[#E11D48]"
                    : isCaution
                    ? "text-[#B45309]"
                    : "text-[#059669]"
                }`}
              >
                {isThreat
                  ? "UNTOUCHABLE • BLOCKED BEFORE TAP"
                  : isCaution
                  ? "VERIFY BEFORE TAPPING"
                  : "VERIFIED SAFE TO TAP"}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white ${
                  isThreat ? "bg-[#E11D48]" : isCaution ? "bg-[#D97706]" : "bg-[#059669]"
                }`}
              >
                {event.classification_pill}
              </span>
              {isSafe && event.trust_badge && (
                <span className="rounded-full border border-[#6EE7B7] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#047857]">
                  {event.trust_badge}
                </span>
              )}
            </div>
          </div>

          <span className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 font-mono-tech text-[11px] font-bold text-[#334155]">
            RISK {event.risk_score}/100 • {event.latency_ms}ms
          </span>
        </div>

        <div className="p-4 sm:p-5">
          <p className="break-all rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-tech text-xs font-semibold text-[#0F172A]">
            {event.target_input}
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
            {event.decision_reason}
          </p>

          <div className="mt-4 flex flex-col gap-3 border-t border-[#F1F5F9] pt-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {event.warning_tags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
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

            {onInspect && (
              <button
                type="button"
                onClick={() => onInspect(event)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E293B]"
              >
                <span>Inspect Full Source &amp; IP</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
