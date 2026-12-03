"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, FileImage, Hash, ShieldAlert, Upload } from "lucide-react";
import { PreTapAlertBanner } from "@/components/PreTapAlertBanner";
import { ForensicReceiptLensIcon, SculptedIconBadge } from "@/components/CiphraIcons";
import { apiScanReceipt } from "@/lib/api";
import { triggerLiveOsPushNotification } from "@/lib/audio";
import type { PreTapUserSession, ScanEventResponse } from "@/lib/types";

interface ReceiptForensicsViewProps {
  session: PreTapUserSession;
  persistHistory?: boolean;
  onScanComplete: (event: ScanEventResponse) => void;
  onInspectEvent: (event: ScanEventResponse) => void;
  onReplayFlash?: (event: ScanEventResponse) => void;
}

export function ReceiptForensicsView({
  session,
  persistHistory = true,
  onScanComplete,
  onInspectEvent,
  onReplayFlash,
}: ReceiptForensicsViewProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [utr, setUtr] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [latestEvent, setLatestEvent] = useState<ScanEventResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setError(null);
    setSelectedFile(file);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a payment confirmation screenshot (.png, .jpg, .jpeg, .webp).");
      return;
    }
    setAnalyzing(true);
    setError(null);
    try {
      const event = await apiScanReceipt({
        file: selectedFile,
        utr: utr.trim() || undefined,
        persist: persistHistory,
        session,
      });
      setLatestEvent(event);
      onScanComplete(event);
      triggerLiveOsPushNotification(event, onInspectEvent);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Receipt ELA analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  };

  const rf = latestEvent?.receipt_forensics;

  return (
    <div className="space-y-5">
      <motion.div whileHover={{ y: -2 }} className="tactile-card rounded-3xl p-4 sm:p-6">
        <div className="flex items-start gap-3.5">
          <SculptedIconBadge tone="indigo">
            <ForensicReceiptLensIcon className="h-6 w-6" />
          </SculptedIconBadge>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A]">
              Payment Receipt ELA &amp; UTR Forensics
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Detects forged GPay/PhonePe/Paytm screenshots via real JPEG Error Level Analysis (<code className="font-mono-tech">Q=90</code>), EXIF editor tags, and 12-digit NPCI UTR structure.
            </p>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <input
                ref={inputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-6 text-center transition hover:border-[#0D9488] hover:bg-[#F0FDFA]/40"
              >
                <Upload className="h-6 w-6 text-[#0D9488]" />
                <span className="mt-2 break-all text-xs font-extrabold text-[#0F172A]">
                  {selectedFile ? selectedFile.name : "Select Payment Screenshot"}
                </span>
                <span className="mt-0.5 text-[11px] text-[#64748B]">
                  Supports .png, .jpg, .jpeg, .webp (max 12 MB)
                </span>
              </button>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-3">
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">
                  NPCI 12-Digit UTR Number (Optional)
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    placeholder="e.g. 432910482910"
                    maxLength={24}
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-9 pr-3 font-mono-tech text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0D9488] focus:bg-white"
                  />
                </div>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  Validates 12-digit NPCI structure (<code className="font-mono-tech">^\d&#123;12&#125;$</code>) and rejects forged sequences.
                </p>
              </div>

              <button
                type="submit"
                disabled={analyzing || !selectedFile}
                className="tactile-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold disabled:opacity-50"
              >
                <span>{analyzing ? "Computing Q=90 ELA..." : "Run ELA Receipt Forensics"}</span>
              </button>
            </div>
          </div>
        </form>
      </motion.div>

      {error && (
        <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs font-semibold text-[#9F1239]">
          {error}
        </div>
      )}

      {latestEvent && (
        <div className="space-y-2.5">
          <PreTapAlertBanner event={latestEvent} onInspect={onInspectEvent} />
          {onReplayFlash && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onReplayFlash(latestEvent)}
                className="text-xs font-bold text-[#0D9488] hover:underline"
              >
                Open Center-Screen Flash Card
              </button>
            </div>
          )}
        </div>
      )}

      {rf && (
        <div className="tactile-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Error Level Analysis (ELA) Visual Comparison
            </h3>
            <div className="flex flex-wrap gap-2 font-mono-tech text-xs">
              <span className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[#334155]">
                Mean Residual: <strong>{rf.ela_mean_residual}</strong>
              </span>
              <span className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[#334155]">
                Block Contrast: <strong>{rf.ela_block_contrast_ratio}x</strong>
              </span>
              <span className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[#334155]">
                High-Error Area: <strong>{rf.ela_high_residual_pct}%</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <FileImage className="h-3.5 w-3.5 text-[#0D9488]" />
                  Original Screenshot
                </span>
                <span className="font-mono-tech text-[11px]">
                  {rf.image_width}x{rf.image_height} • {rf.image_format}
                </span>
              </div>
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Uploaded payment receipt"
                  className="max-h-80 w-full rounded-xl object-contain bg-white border border-[#E2E8F0]"
                />
              )}
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#475569]">
                <span>Q=90 JPEG ELA Residual Heatmap</span>
                <span className="font-mono-tech text-[11px] text-[#E11D48]">
                  Bright patches = Spliced text/edits
                </span>
              </div>
              <img
                src={rf.ela_heatmap_base64}
                alt="ELA residual heatmap"
                className="max-h-80 w-full rounded-xl object-contain bg-[#0F172A] border border-[#E2E8F0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                EXIF &amp; Metadata Integrity
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
                {rf.exif_findings.map((item, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    {rf.exif_software_detected ? (
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E11D48]" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                    )}
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                NPCI UTR Verification
              </div>
              <p className="mt-2 font-mono-tech text-xs font-semibold text-[#0F172A]">
                {rf.utr_note}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
