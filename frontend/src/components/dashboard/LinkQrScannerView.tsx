"use client";

import React, { useRef, useState } from "react";
import jsQR from "jsqr";
import { motion } from "framer-motion";
import { Link2, Upload, Zap } from "lucide-react";
import { PreTapAlertBanner } from "@/components/PreTapAlertBanner";
import { OpticalLinkRadarIcon, SculptedIconBadge } from "@/components/CiphraIcons";
import { apiScanLink } from "@/lib/api";
import { triggerLiveOsPushNotification } from "@/lib/audio";
import type { PreTapUserSession, ScanEventResponse } from "@/lib/types";

interface LinkQrScannerViewProps {
  session: PreTapUserSession;
  persistHistory?: boolean;
  allowNetworkProbe?: boolean;
  onScanComplete: (event: ScanEventResponse) => void;
  onInspectEvent: (event: ScanEventResponse) => void;
  onReplayFlash?: (event: ScanEventResponse) => void;
}

const QUICK_TESTS = [
  {
    label: ".gov Spoof",
    value: "https://uidai.gov.in.kyc-verify.top/aadhaar-ekyc",
  },
  {
    label: "Fake UPI Refund",
    value: "upi://pay?pa=refund@okicici&pn=Customer%20Refund&am=4999&tn=Claim%20Cashback",
  },
  {
    label: "Short-URL Trap",
    value: "https://bit.ly/sbi-kyc-urgent-verify",
  },
  {
    label: "Official .bank.in",
    value: "https://onlinesbi.sbi.bank.in/",
  },
  {
    label: "College Form",
    value: "https://docs.google.com/forms/d/e/1FAIpQLSf_hackathon_reg/viewform",
  },
];

export function LinkQrScannerView({
  session,
  persistHistory = true,
  allowNetworkProbe = true,
  onScanComplete,
  onInspectEvent,
  onReplayFlash,
}: LinkQrScannerViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [target, setTarget] = useState("");
  const [scanning, setScanning] = useState(false);
  const [decodedQrPayload, setDecodedQrPayload] = useState<string | null>(null);
  const [qrFileName, setQrFileName] = useState<string | null>(null);
  const [latestEvent, setLatestEvent] = useState<ScanEventResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const executeScan = async (payload: string, scanType: "LINK" | "UPI" | "QR") => {
    const clean = payload.trim();
    if (!clean) return;
    setScanning(true);
    setError(null);
    try {
      const resolvedType =
        scanType === "QR"
          ? "QR"
          : clean.toLowerCase().startsWith("upi://")
          ? "UPI"
          : "LINK";
      const event = await apiScanLink({
        target: clean,
        scanType: resolvedType,
        persist: persistHistory,
        allowNetwork: allowNetworkProbe,
        session,
      });
      setLatestEvent(event);
      onScanComplete(event);
      triggerLiveOsPushNotification(event, onInspectEvent);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to inspect target.");
    } finally {
      setScanning(false);
    }
  };

  const handleQrFile = async (file: File) => {
    setError(null);
    setQrFileName(file.name);
    setDecodedQrPayload(null);

    try {
      const imgUrl = URL.createObjectURL(file);
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Could not load QR image file."));
        img.src = imgUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable.");

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(imgUrl);

      const qrResult = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "attemptBoth",
      });

      if (!qrResult || !qrResult.data) {
        setError(
          "No readable QR code detected in this image. Ensure the QR square is clear and cropped cleanly."
        );
        return;
      }

      setDecodedQrPayload(qrResult.data);
      setTarget(qrResult.data);
      await executeScan(qrResult.data, "QR");
    } catch (err) {
      setError(err instanceof Error ? err.message : "QR decoding failed.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Main Link / UPI Input Card */}
        <motion.div
          whileHover={{ y: -2 }}
          className="tactile-card lg:col-span-7 rounded-3xl p-4 sm:p-6"
        >
          <div className="flex items-start gap-3.5">
            <SculptedIconBadge tone="teal">
              <OpticalLinkRadarIcon className="h-6 w-6" />
            </SculptedIconBadge>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A]">
                Link &amp; QR Pre-Tap Radar
              </h2>
              <p className="text-xs text-[#64748B]">
                Unrolls shortened URLs, checks right-anchored <code className="font-mono-tech">eTLD+1</code>, and intercepts deceptive <code className="font-mono-tech">upi://</code> intents before you tap.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {QUICK_TESTS.map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={() => {
                  setDecodedQrPayload(null);
                  setTarget(t.value);
                  void executeScan(t.value, "LINK");
                }}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#334155] shadow-sm transition hover:border-[#99F6E4] hover:bg-[#F0FDFA] hover:text-[#0F766E]"
              >
                {t.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDecodedQrPayload(null);
              void executeScan(target, "LINK");
            }}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1 min-w-0">
              <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Enter URL (https://...) or UPI deep link (upi://pay?pa=...)"
                className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-3.5 pl-10 pr-4 font-mono-tech text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition focus:border-[#0D9488] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={scanning || !target.trim()}
              className="tactile-btn-primary inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold disabled:opacity-50 whitespace-nowrap"
            >
              <Zap className="h-4 w-4" />
              <span>{scanning ? "Scanning..." : "Check Before Tap"}</span>
            </button>
          </form>
        </motion.div>

        {/* Dedicated Client-Side QRishing Decoder Card */}
        <motion.div
          whileHover={{ y: -2 }}
          className="tactile-card lg:col-span-5 rounded-3xl p-4 sm:p-6 flex flex-col justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <SculptedIconBadge tone="indigo">
              <OpticalLinkRadarIcon className="h-6 w-6" />
            </SculptedIconBadge>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                On-Device QRishing Decoder (<code className="font-mono-tech text-xs">jsqr</code>)
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Upload any QR screenshot or poster image. Decodes locally in your browser before inspecting the payload.
              </p>
            </div>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleQrFile(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-[#F8FAFC]"
            >
              <Upload className="h-4 w-4 text-[#0D9488]" />
              <span>Upload QR Image</span>
            </button>
          </div>

          {decodedQrPayload && (
            <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-3.5 py-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] break-all">
                Decoded QR Payload ({qrFileName})
              </div>
              <div className="mt-1 break-all font-mono-tech text-xs font-semibold text-[#0F172A]">
                {decodedQrPayload}
              </div>
            </div>
          )}
        </motion.div>
      </div>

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
    </div>
  );
}
