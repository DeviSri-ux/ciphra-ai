"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  DangerBarrierIcon,
  ForensicReceiptLensIcon,
  InterceptShieldCoreIcon,
  SculptedIconBadge,
  SpeedQuantumIcon,
  VerifiedPrismIcon,
} from "@/components/SculptedIcons";
import type { UserStatsResponse } from "@/lib/types";

interface SummaryStripProps {
  stats: UserStatsResponse;
}

export function SummaryStrip({ stats }: SummaryStripProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {/* My Scans (Teal Accent) */}
      <motion.div
        whileHover={{ y: -2 }}
        className="tactile-card overflow-hidden rounded-2xl p-3.5 sm:p-4"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0D9488] to-[#14B8A6]" />
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            My Scans
          </span>
          <SculptedIconBadge tone="teal" className="!h-9 !w-9 !rounded-xl">
            <InterceptShieldCoreIcon className="h-5 w-5" />
          </SculptedIconBadge>
        </div>
        <div className="mt-2 font-mono-tech text-2xl font-extrabold text-[#0F172A]">
          {stats.total_scans}
        </div>
        <div className="mt-0.5 text-[11px] font-medium text-[#64748B]">
          Per-user isolated count
        </div>
      </motion.div>

      {/* Verified Safe (Emerald Accent) */}
      <motion.div
        whileHover={{ y: -2 }}
        className="tactile-card overflow-hidden rounded-2xl p-3.5 sm:p-4"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#059669] to-[#10B981]" />
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Verified Safe
          </span>
          <SculptedIconBadge tone="emerald" className="!h-9 !w-9 !rounded-xl">
            <VerifiedPrismIcon className="h-5 w-5" />
          </SculptedIconBadge>
        </div>
        <div className="mt-2 font-mono-tech text-2xl font-extrabold text-[#059669]">
          {stats.safe_percentage.toFixed(1)}%
        </div>
        <div className="mt-0.5 text-[11px] font-medium text-[#64748B]">
          {stats.safe_count} clean items
        </div>
      </motion.div>

      {/* Blocked (Crimson Accent) */}
      <motion.div
        whileHover={{ y: -2 }}
        className="tactile-card overflow-hidden rounded-2xl p-3.5 sm:p-4"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#E11D48] to-[#FB7185]" />
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Blocked
          </span>
          <SculptedIconBadge tone="crimson" className="!h-9 !w-9 !rounded-xl">
            <DangerBarrierIcon className="h-5 w-5" />
          </SculptedIconBadge>
        </div>
        <div className="mt-2 font-mono-tech text-2xl font-extrabold text-[#E11D48]">
          {stats.threat_percentage.toFixed(1)}%
        </div>
        <div className="mt-0.5 text-[11px] font-medium text-[#64748B]">
          {stats.threat_count} untouchable
        </div>
      </motion.div>

      {/* Forged Receipts (Amber Accent) */}
      <motion.div
        whileHover={{ y: -2 }}
        className="tactile-card overflow-hidden rounded-2xl p-3.5 sm:p-4"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#D97706] to-[#F59E0B]" />
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Forged Receipts
          </span>
          <SculptedIconBadge tone="amber" className="!h-9 !w-9 !rounded-xl">
            <ForensicReceiptLensIcon className="h-5 w-5" />
          </SculptedIconBadge>
        </div>
        <div className="mt-2 font-mono-tech text-2xl font-extrabold text-[#D97706]">
          {stats.forged_receipt_count}
        </div>
        <div className="mt-0.5 text-[11px] font-medium text-[#64748B]">
          ELA tampered proofs
        </div>
      </motion.div>

      {/* Mean Latency (Teal-to-Indigo Accent) */}
      <motion.div
        whileHover={{ y: -2 }}
        className="tactile-card overflow-hidden col-span-2 sm:col-span-1 rounded-2xl p-3.5 sm:p-4"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0D9488] to-[#4F46E5]" />
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Mean Latency
          </span>
          <SculptedIconBadge tone="indigo" className="!h-9 !w-9 !rounded-xl">
            <SpeedQuantumIcon className="h-5 w-5" />
          </SculptedIconBadge>
        </div>
        <div className="mt-2 font-mono-tech text-2xl font-extrabold text-[#0D9488]">
          {stats.mean_latency_ms.toFixed(1)} ms
        </div>
        <div className="mt-0.5 text-[11px] font-medium text-[#64748B]">
          Real-time CPU firewall
        </div>
      </motion.div>
    </div>
  );
}
