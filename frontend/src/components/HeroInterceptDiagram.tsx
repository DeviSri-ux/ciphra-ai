"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  FileWarning,
  Link2,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

type ScenarioId = "gov_spoof" | "upi_trap" | "official_safe";

interface ScenarioSpec {
  id: ScenarioId;
  label: string;
  badge: string;
  inputLabel: string;
  sampleUrl: string;
  gateDecision: "BLOCKED" | "PASSED";
  alertTitle: string;
  alertSubtitle: string;
  accentColor: string;
}

const SCENARIOS: Record<ScenarioId, ScenarioSpec> = {
  gov_spoof: {
    id: "gov_spoof",
    label: "1. Fake .gov Spoof",
    badge: ".gov Subdomain Spoof",
    inputLabel: "SMS / WhatsApp Link",
    sampleUrl: "uidai.gov.in.kyc-verify.top",
    gateDecision: "BLOCKED",
    alertTitle: "PRE-TAP INTERCEPT • DO NOT TAP",
    alertSubtitle: "eTLD+1 owner is kyc-verify.top — NOT .gov.in",
    accentColor: "#E11D48",
  },
  upi_trap: {
    id: "upi_trap",
    label: "2. Fake UPI Refund",
    badge: "Fake UPI Refund Trap",
    inputLabel: "QR / Deep-Link Intent",
    sampleUrl: "upi://pay?pa=refund@okicici&am=4999",
    gateDecision: "BLOCKED",
    alertTitle: "STOPPED BEFORE UPI PIN PROMPT",
    alertSubtitle: "Receiving INR 4,999 refund never uses upi://pay debit",
    accentColor: "#E11D48",
  },
  official_safe: {
    id: "official_safe",
    label: "3. Official / College Link",
    badge: "Zero False Positive",
    inputLabel: "Portal / Google Form",
    sampleUrl: "uidai.gov.in  |  docs.google.com/forms/...",
    gateDecision: "PASSED",
    alertTitle: "VERIFIED SAFE TO OPEN",
    alertSubtitle: "Right-anchored C0 Official / C1 Academic Trust",
    accentColor: "#059669",
  },
};

export function HeroInterceptDiagram() {
  const [activeId, setActiveId] = useState<ScenarioId>("gov_spoof");
  const active = SCENARIOS[activeId];
  const isBlocked = active.gateDecision === "BLOCKED";

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-sm">
      {/* Interactive Scenario Selector Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3.5">
        <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
          Live Gate Simulation
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(SCENARIOS) as ScenarioId[]).map((key) => {
            const sc = SCENARIOS[key];
            const selected = activeId === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveId(key)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? sc.gateDecision === "BLOCKED"
                      ? "bg-[#E11D48] text-white shadow-sm"
                      : "bg-[#059669] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9]"
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated SVG Intercept Pipeline */}
      <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
        <svg
          viewBox="0 0 600 220"
          className="w-full h-auto"
          role="img"
          aria-label="PreTap Shield Gate Intercept Pipeline"
        >
          {/* Connection Rails */}
          <line
            x1="150"
            y1="110"
            x2="268"
            y2="110"
            stroke="#CBD5E1"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
          <line
            x1="332"
            y1="110"
            x2="450"
            y2="110"
            stroke={isBlocked ? "#FDA4AF" : "#6EE7B7"}
            strokeWidth="3"
            strokeDasharray={isBlocked ? "4 6" : "0"}
          />

          {/* Moving Signal Packet */}
          <motion.circle
            key={`packet-${activeId}`}
            r="6"
            cy="110"
            fill={active.accentColor}
            initial={{ cx: 155, opacity: 0 }}
            animate={
              isBlocked
                ? { cx: [155, 258, 248], opacity: [0, 1, 0] }
                : { cx: [155, 300, 445], opacity: [0, 1, 1] }
            }
            transition={{ duration: 1.65, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Left Node: Incoming Sources */}
          <rect
            x="16"
            y="38"
            width="136"
            height="144"
            rx="14"
            fill="#FFFFFF"
            stroke="#E2E8F0"
            strokeWidth="1.5"
          />
          <text
            x="84"
            y="64"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#64748B"
          >
            INCOMING PAYLOAD
          </text>
          <rect x="28" y="78" width="112" height="26" rx="7" fill="#EFF6FF" />
          <text x="84" y="95" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1D4ED8">
            SMS / Web Link
          </text>
          <rect x="28" y="111" width="112" height="26" rx="7" fill="#F0F9FF" />
          <text x="84" y="128" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0284C7">
            QR Code / UPI URI
          </text>
          <rect x="28" y="144" width="112" height="26" rx="7" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="84" y="161" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
            Receipt Screenshot
          </text>

          {/* Center Node: PreTap Shield Gate */}
          <motion.circle
            key={`pulse-${activeId}`}
            cx="300"
            cy="110"
            r="42"
            fill="none"
            stroke={isBlocked ? "#E11D48" : "#059669"}
            strokeWidth="2"
            initial={{ scale: 0.9, opacity: 0.7 }}
            animate={{ scale: [0.92, 1.18], opacity: [0.7, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
            style={{ transformOrigin: "300px 110px" }}
          />
          <path
            d="M300 66L336 86V134L300 154L264 134V86L300 66Z"
            fill="#1D4ED8"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
          <text
            x="300"
            y="107"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#FFFFFF"
          >
            PRETAP
          </text>
          <text
            x="300"
            y="121"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#BAE6FD"
          >
            GATE
          </text>

          {/* Right Node: Phone Outcome */}
          <rect
            x="448"
            y="38"
            width="136"
            height="144"
            rx="14"
            fill="#FFFFFF"
            stroke={isBlocked ? "#E11D48" : "#059669"}
            strokeWidth="2"
          />
          <text
            x="516"
            y="64"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#64748B"
          >
            DEVICE OUTCOME
          </text>
          <rect
            x="462"
            y="82"
            width="108"
            height="32"
            rx="8"
            fill={isBlocked ? "#FFF1F2" : "#ECFDF5"}
          />
          <text
            x="516"
            y="102"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={isBlocked ? "#E11D48" : "#059669"}
          >
            {isBlocked ? "BLOCKED" : "SAFE PASS"}
          </text>
          <text x="516" y="138" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
            {isBlocked ? "Zero-Day Alert" : "Quiet Green Badge"}
          </text>
          <text x="516" y="155" textAnchor="middle" fontSize="9.5" fill="#64748B">
            {isBlocked ? "Before Tap / PIN" : "0% False Positive"}
          </text>
        </svg>

        {/* Live Outcome Card Below SVG */}
        <motion.div
          key={`card-${activeId}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-3 flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
            isBlocked
              ? "border-[#FECDD3] bg-[#FFF1F2]"
              : "border-[#A7F3D0] bg-[#ECFDF5]"
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            {isBlocked ? (
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#E11D48]" strokeWidth={2} />
            ) : (
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" strokeWidth={2} />
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-extrabold uppercase tracking-wider ${
                    isBlocked ? "text-[#E11D48]" : "text-[#059669]"
                  }`}
                >
                  {active.alertTitle}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono-tech text-[11px] font-semibold text-[#0F172A] border border-[#E2E8F0]">
                  {activeId === "upi_trap" ? (
                    <QrCode className="h-3 w-3 text-[#0284C7]" strokeWidth={2} />
                  ) : activeId === "gov_spoof" ? (
                    <FileWarning className="h-3 w-3 text-[#E11D48]" strokeWidth={2} />
                  ) : (
                    <Link2 className="h-3 w-3 text-[#059669]" strokeWidth={2} />
                  )}
                  <span className="truncate max-w-[230px]">{active.sampleUrl}</span>
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#334155]">{active.alertSubtitle}</p>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              isBlocked ? "bg-[#E11D48] text-white" : "bg-[#059669] text-white"
            }`}
          >
            {isBlocked ? (
              <Smartphone className="h-3 w-3" strokeWidth={2} />
            ) : (
              <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
            )}
            <span>{active.badge}</span>
          </span>
        </motion.div>
      </div>
    </div>
  );
}
