"use client";

import React, { useId } from "react";

interface IconProps {
  className?: string;
  active?: boolean;
}

export function CiphraIconBadge({
  children,
  tone = "teal",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "teal" | "indigo" | "crimson" | "emerald" | "amber";
  className?: string;
}) {
  const toneClasses =
    tone === "crimson"
      ? "from-rose-500/12 via-white to-rose-400/15 border-rose-200/70"
      : tone === "emerald"
      ? "from-emerald-500/12 via-white to-teal-400/15 border-emerald-200/70"
      : tone === "amber"
      ? "from-amber-500/12 via-white to-orange-400/15 border-amber-200/70"
      : tone === "indigo"
      ? "from-indigo-500/12 via-white to-teal-400/12 border-indigo-200/70"
      : "from-teal-500/12 via-white to-indigo-500/12 border-teal-200/60";

  return (
    <div
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br backdrop-blur-sm shadow-sm ${toneClasses} ${className}`}
    >
      {children}
    </div>
  );
}

/** 1. Link, UPI & QR Radar Jewel Icon (Zero Black Strokes) */
export function OpticalLinkRadarIcon({ className = "h-6 w-6", active = false }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const primary = active ? "#FFFFFF" : "#0D9488";
  const secondary = active ? "#BAE6FD" : "#4F46E5";
  const plateOpacity = active ? "0.24" : "0.22";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ciph-olr-${uid}`} x1="3" y1="3" x2="25" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? "#FFFFFF" : "#2DD4BF"} stopOpacity={plateOpacity} />
          <stop offset="100%" stopColor={active ? "#E0E7FF" : "#818CF8"} stopOpacity={plateOpacity} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="22" height="22" rx="7" fill={`url(#ciph-olr-${uid})`} />
      <path
        d="M6.5 10V7.5C6.5 6.95 6.95 6.5 7.5 6.5H10M18 6.5H20.5C21.05 6.5 21.5 6.95 21.5 7.5V10M6.5 18V20.5C6.5 21.05 6.95 21.5 7.5 21.5H10M18 21.5H20.5C21.05 21.5 21.5 21.05 21.5 20.5V18"
        stroke={secondary}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="14" r="5" stroke={primary} strokeWidth="1.85" strokeDasharray="3.2 2.2" />
      <path d="M9.5 14H18.5" stroke={primary} strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.85" />
      <circle cx="14" cy="14" r="2.2" fill={primary} />
    </svg>
  );
}

/** 2. Receipt ELA Forensics Jewel Icon (Zero Black Strokes) */
export function ForensicReceiptLensIcon({ className = "h-6 w-6", active = false }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const primary = active ? "#FFFFFF" : "#4F46E5";
  const accent = active ? "#A5F3FC" : "#0D9488";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ciph-frl-${uid}`} x1="5" y1="3" x2="22" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? "#FFFFFF" : "#818CF8"} stopOpacity="0.26" />
          <stop offset="100%" stopColor={active ? "#E0E7FF" : "#2DD4BF"} stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d="M6.5 5C6.5 4.17 7.17 3.5 8 3.5H18C18.83 3.5 19.5 4.17 19.5 5V22.5L16.75 20.7L14 22.5L11.25 20.7L8.5 22.5L6.5 21.2V5Z"
        fill={`url(#ciph-frl-${uid})`}
        stroke={primary}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path d="M9.8 8.8H16.2M9.8 12.2H13.5" stroke={accent} strokeWidth="1.75" strokeLinecap="round" />
      <circle
        cx="18.8"
        cy="17.8"
        r="4.3"
        fill={active ? "rgba(255,255,255,0.22)" : "#FFFFFF"}
        stroke={accent}
        strokeWidth="1.8"
      />
      <path d="M22 21L24.5 23.5" stroke={accent} strokeWidth="2" strokeLinecap="round" />
      <circle cx="18.8" cy="17.8" r="1.5" fill={primary} />
    </svg>
  );
}

/** 3. Forensic Inspector Jewel Icon (Zero Black Strokes) */
export function DeepVaultInspectIcon({ className = "h-6 w-6", active = false }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const primary = active ? "#FFFFFF" : "#0D9488";
  const secondary = active ? "#C7D2FE" : "#4F46E5";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ciph-dvi-${uid}`} x1="4" y1="5" x2="24" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? "#FFFFFF" : "#2DD4BF"} stopOpacity="0.25" />
          <stop offset="100%" stopColor={active ? "#E0E7FF" : "#818CF8"} stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="6"
        width="20"
        height="16"
        rx="5"
        fill={`url(#ciph-dvi-${uid})`}
        stroke={secondary}
        strokeWidth="1.65"
      />
      <path d="M8.5 11.8H13.5M8.5 16.2H19.5" stroke={secondary} strokeWidth="1.75" strokeLinecap="round" />
      <path d="M16 11.8H19.5" stroke={primary} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="19.5" cy="11.8" r="2.1" fill={primary} />
      <circle cx="8.5" cy="11.8" r="1.4" fill={secondary} />
    </svg>
  );
}

/** 4. IEEE Benchmark Jewel Icon (Zero Black Strokes) */
export function ResearchPulseChartIcon({ className = "h-6 w-6", active = false }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const primary = active ? "#FFFFFF" : "#0D9488";
  const secondary = active ? "#BAE6FD" : "#4F46E5";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ciph-rpc-${uid}`} x1="4" y1="22" x2="24" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? "#FFFFFF" : "#2DD4BF"} stopOpacity="0.22" />
          <stop offset="100%" stopColor={active ? "#E0E7FF" : "#818CF8"} stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <rect x="4" y="4.5" width="20" height="19" rx="5.5" fill={`url(#ciph-rpc-${uid})`} />
      <path d="M8.5 19.5V14.5M13.8 19.5V11.2M19.2 19.5V8.5" stroke={primary} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M7.5 12.8L13.5 9.2L20.5 6.8" stroke={secondary} strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="20.5" cy="6.8" r="2" fill={secondary} />
    </svg>
  );
}

/** 5. Settings Control Jewel Icon (Zero Black Strokes) */
export function SettingsControlIcon({ className = "h-6 w-6", active = false }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const primary = active ? "#FFFFFF" : "#0D9488";
  const secondary = active ? "#BAE6FD" : "#4F46E5";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ciph-sci-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? "#FFFFFF" : "#2DD4BF"} stopOpacity="0.22" />
          <stop offset="100%" stopColor={active ? "#E0E7FF" : "#818CF8"} stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect x="3.5" y="4.5" width="21" height="19" rx="6" fill={`url(#ciph-sci-${uid})`} />
      <path d="M7.5 10.5H20.5M7.5 17.5H20.5" stroke={secondary} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="11.5" cy="10.5" r="2.4" fill={active ? "#0D9488" : "#FFFFFF"} stroke={primary} strokeWidth="1.8" />
      <circle cx="16.8" cy="17.5" r="2.4" fill={active ? "#4F46E5" : "#FFFFFF"} stroke={secondary} strokeWidth="1.8" />
    </svg>
  );
}

/** 6. Intercept Shield Core Jewel Icon (Zero Black Strokes) */
export function InterceptShieldCoreIcon({ className = "h-6 w-6", active = false }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const primary = active ? "#FFFFFF" : "#0D9488";
  const secondary = active ? "#C7D2FE" : "#4F46E5";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ciph-isc-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#818CF8" stopOpacity="0.26" />
        </linearGradient>
      </defs>
      <path
        d="M14 3.5L24.5 14L14 24.5L3.5 14L14 3.5Z"
        fill={`url(#ciph-isc-${uid})`}
        stroke={primary}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M6.8 14H21.2" stroke={secondary} strokeWidth="1.85" strokeLinecap="round" />
      <circle cx="14" cy="14" r="2.6" fill="#FFFFFF" stroke={secondary} strokeWidth="1.75" />
    </svg>
  );
}

/** 7. Verified Safe Prism Jewel Icon (Zero Black Strokes) */
export function VerifiedPrismIcon({ className = "h-6 w-6", active = false }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const strokeCol = active ? "#FFFFFF" : "#059669";
  const checkCol = active ? "#FFFFFF" : "#0D9488";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ciph-vpi-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path
        d="M14 3.5L23.2 8.8V19.2L14 24.5L4.8 19.2V8.8L14 3.5Z"
        fill={`url(#ciph-vpi-${uid})`}
        stroke={strokeCol}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 14.3L12.6 17.3L18.7 11.2"
        stroke={checkCol}
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18.7" cy="11.2" r="1.6" fill={strokeCol} />
    </svg>
  );
}

/** 8. Untouchable Danger Barrier Jewel Icon (Zero Black Strokes) */
export function DangerBarrierIcon({ className = "h-6 w-6", active = false }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const primary = active ? "#FFFFFF" : "#E11D48";
  const inner = active ? "#FFFFFF" : "#BE123C";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ciph-dbi-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E11D48" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path
        d="M10.2 3.8H17.8L24.2 10.2V17.8L17.8 24.2H10.2L3.8 17.8V10.2L10.2 3.8Z"
        fill={`url(#ciph-dbi-${uid})`}
        stroke={primary}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M9.8 9.8L18.2 18.2M18.2 9.8L9.8 18.2" stroke={inner} strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="14" cy="14" r="2" fill={primary} />
    </svg>
  );
}

/** 9. Speed Quantum Jewel Icon (Zero Black Strokes) */
export function SpeedQuantumIcon({ className = "h-6 w-6", active = false }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const primary = active ? "#FFFFFF" : "#0D9488";
  const secondary = active ? "#BAE6FD" : "#4F46E5";

  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ciph-sqi-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#818CF8" stopOpacity="0.26" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="10" fill={`url(#ciph-sqi-${uid})`} />
      <path d="M6.8 18.5A8.8 8.8 0 1 1 21.2 18.5" stroke={secondary} strokeWidth="1.75" strokeLinecap="round" />
      <path
        d="M15 7.5L10.5 14.4H14.4L13.1 20.5L17.9 13.5H14L15 7.5Z"
        fill={primary}
        stroke={secondary}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <circle cx="21.2" cy="18.5" r="1.7" fill={secondary} />
    </svg>
  );
}

export const SculptedIconBadge = CiphraIconBadge;
