"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  DangerBarrierIcon,
  SculptedIconBadge,
  VerifiedPrismIcon,
} from "@/components/SculptedIcons";

type TheaterScenarioId = "sms_kyc" | "upi_refund" | "college_form";

interface TheaterScenario {
  id: TheaterScenarioId;
  buttonLabel: string;
  senderApp: string;
  msgTitle: string;
  msgSnippet: string;
  payload: string;
  verdict: "UNTOUCHABLE" | "VERIFIED_SAFE";
  flashTitle: string;
  flashSubtitle: string;
  pill: string;
  latency: string;
}

const THEATER_SCENARIOS: Record<TheaterScenarioId, TheaterScenario> = {
  sms_kyc: {
    id: "sms_kyc",
    buttonLabel: "SMS: PM-Kisan KYC",
    senderApp: "SMS • Unknown Sender",
    msgTitle: "Urgent: PM-Kisan Aadhaar eKYC Expiring",
    msgSnippet: "Tap to update Aadhaar immediately to avoid account hold.",
    payload: "uidai.gov.in.kyc-verify.top",
    verdict: "UNTOUCHABLE",
    flashTitle: "UNTOUCHABLE • BLOCKED BEFORE TAP",
    flashSubtitle: "eTLD+1 resolves to kyc-verify.top — NOT .gov.in",
    pill: ".gov Subdomain Spoof",
    latency: "1.1 ms",
  },
  upi_refund: {
    id: "upi_refund",
    buttonLabel: "UPI: ₹4,999 Refund",
    senderApp: "QR / Deep-Link Intent",
    msgTitle: "Cashback Refund Approved: ₹4,999",
    msgSnippet: "Scan or tap to receive instant UPI refund to your bank.",
    payload: "upi://pay?pa=refund@okicici&am=4999",
    verdict: "UNTOUCHABLE",
    flashTitle: "STOPPED BEFORE UPI PIN PROMPT",
    flashSubtitle: "Receiving ₹4,999 never uses a upi://pay debit request",
    pill: "Fake UPI Refund Trap",
    latency: "0.8 ms",
  },
  college_form: {
    id: "college_form",
    buttonLabel: "College Hackathon Form",
    senderApp: "Campus Official Group",
    msgTitle: "National Cyber Hackathon Registration",
    msgSnippet: "Submit your team abstract before Friday 6:00 PM.",
    payload: "docs.google.com/forms/d/e/1FAIpQL...",
    verdict: "VERIFIED_SAFE",
    flashTitle: "VERIFIED SAFE TO TAP",
    flashSubtitle: "Authorized C1 collaborative form • 0% false positive",
    pill: "Verified College / Office",
    latency: "0.7 ms",
  },
};

const ORDER: TheaterScenarioId[] = ["sms_kyc", "upi_refund", "college_form"];

export function HeroInteractiveTheater() {
  const [activeId, setActiveId] = useState<TheaterScenarioId>("sms_kyc");
  const [manualOverride, setManualOverride] = useState(false);

  useEffect(() => {
    if (manualOverride) return;
    const timer = window.setInterval(() => {
      setActiveId((curr) => {
        const idx = ORDER.indexOf(curr);
        return ORDER[(idx + 1) % ORDER.length];
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [manualOverride]);

  const active = THEATER_SCENARIOS[activeId];
  const isBlocked = active.verdict === "UNTOUCHABLE";

  return (
    <div className="relative flex flex-col items-center w-full">
      {/* Soft Dot-Grid & Ambient Optical Glow Stage */}
      <div className="relative w-full max-w-[340px] sm:max-w-[440px] mx-auto rounded-[28px] sm:rounded-[32px] border border-[#E2E8F0] bg-[#F8FAFC]/80 bg-dot-matrix p-4 sm:p-8 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.1)] overflow-hidden">
        <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#0D9488]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-[#4F46E5]/10 blur-3xl" />

        {/* 3D-Tilted Sleek White/Silver Smartphone Frame */}
        <motion.div
          initial={{ rotateY: -6, rotateX: 3 }}
          whileHover={{ rotateY: 0, rotateX: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 22 }}
          style={{ transformPerspective: 1100 }}
          className="relative mx-auto w-full max-w-[268px] sm:max-w-[300px] rounded-[34px] sm:rounded-[38px] border-[5px] sm:border-[6px] border-[#E2E8F0] bg-white p-3 sm:p-3.5 shadow-[0_28px_56px_-12px_rgba(15,23,42,0.18)]"
        >
          {/* Phone Top Speaker / Dynamic Notch */}
          <div className="mx-auto mb-3 flex w-24 items-center justify-center gap-1.5 rounded-full bg-[#0F172A] py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
            <span className="h-1 w-8 rounded-full bg-[#334155]" />
          </div>

          {/* Phone Screen Canvas */}
          <div className="relative overflow-hidden rounded-[26px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 min-h-[318px] flex flex-col justify-between">
            {/* Live Optical Laser Scanner Sweep */}
            <motion.div
              key={`laser-${activeId}`}
              initial={{ top: "4%" }}
              animate={{ top: ["4%", "88%", "4%"] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-gradient-to-r from-transparent via-[#0D9488] to-transparent shadow-[0_0_12px_#0D9488]"
            />

            {/* Incoming Message Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`msg-${activeId}`}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.28 }}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-sm"
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  <span>{active.senderApp}</span>
                  <span className="font-mono-tech text-[#0D9488]">{active.latency}</span>
                </div>
                <div className="mt-1.5 text-xs font-extrabold text-[#0F172A]">
                  {active.msgTitle}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-[#475569]">
                  {active.msgSnippet}
                </p>
                <div className="mt-2 truncate rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono-tech text-[10px] font-semibold text-[#0F172A]">
                  {active.payload}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Miniature Live Center-Flash Interception Card Inside Phone */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`flash-${activeId}`}
                initial={{ opacity: 0, scale: 0.92, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 360, damping: 24, delay: 0.12 }}
                className={`mt-3 rounded-2xl border-2 bg-white p-3.5 text-center shadow-lg ${
                  isBlocked
                    ? "border-[#E11D48] shadow-[0_12px_28px_-8px_rgba(225,29,72,0.3)]"
                    : "border-[#059669] shadow-[0_12px_28px_-8px_rgba(5,150,105,0.25)]"
                }`}
              >
                <div className="flex justify-center">
                  <SculptedIconBadge
                    tone={isBlocked ? "crimson" : "emerald"}
                    className="!h-10 !w-10 !rounded-xl"
                  >
                    {isBlocked ? (
                      <DangerBarrierIcon className="h-6 w-6" />
                    ) : (
                      <VerifiedPrismIcon className="h-6 w-6" />
                    )}
                  </SculptedIconBadge>
                </div>

                <div
                  className={`mt-2 text-[11px] font-extrabold tracking-wide ${
                    isBlocked ? "text-[#E11D48]" : "text-[#059669]"
                  }`}
                >
                  {active.flashTitle}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-[#475569]">
                  {active.flashSubtitle}
                </p>
                <div className="mt-2.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white bg-gradient-to-r from-[#0F172A] to-[#334155]">
                  {active.pill}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* 3 Interactive Scenario Trigger Buttons Beneath the Phone */}
        <div className="mt-5 flex flex-wrap justify-center gap-1.5 sm:gap-2">
          {ORDER.map((id) => {
            const sc = THEATER_SCENARIOS[id];
            const selected = activeId === id;
            const threat = sc.verdict === "UNTOUCHABLE";
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setManualOverride(true);
                  setActiveId(id);
                }}
                className={`rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold transition-all ${
                  selected
                    ? threat
                      ? "bg-[#E11D48] text-white shadow-[0_6px_16px_-4px_rgba(225,29,72,0.45)]"
                      : "bg-[#059669] text-white shadow-[0_6px_16px_-4px_rgba(5,150,105,0.45)]"
                    : "border border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC] shadow-sm"
                }`}
              >
                {sc.buttonLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
