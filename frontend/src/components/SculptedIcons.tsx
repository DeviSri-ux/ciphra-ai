"use client";

import React, { useId } from "react";

interface IconProps {
  className?: string;
}

export function SculptedIconBadge({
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
      ? "from-rose-50 via-white to-rose-100/70 border-rose-200/80"
      : tone === "emerald"
      ? "from-emerald-50 via-white to-teal-50 border-emerald-200/80"
      : tone === "amber"
      ? "from-amber-50 via-white to-orange-50 border-amber-200/80"
      : tone === "indigo"
      ? "from-indigo-50 via-white to-teal-50 border-indigo-200/80"
      : "from-teal-50 via-white to-indigo-50 border-teal-200/70";

  return (
    <div
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br shadow-sm ${toneClasses} ${className}`}
    >
      {children}
    </div>
  );
}

/** 1. Link, UPI & QR Scanner */
export function OpticalLinkRadarIcon({ className = "h-6 w-6" }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`olr-${uid}`} x1="3" y1="3" x2="25" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      {/* Layer 1: Translucent Optical Backplate */}
      <circle cx="14" cy="14" r="10.5" fill={`url(#olr-${uid})`} />
      {/* Layer 2: Crisp Structural Radar & QR Reticle */}
      <path d="M5 9V5H9M19 5H23V9M5 19V23H9M19 23H23V19" stroke="#0F172A" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="14" r="5.5" stroke="#0D9488" strokeWidth="1.8" strokeDasharray="3 2" />
      <path d="M9.5 14H18.5" stroke="#4F46E5" strokeWidth="1.75" strokeLinecap="round" />
      {/* Layer 3: Glowing Accent Node */}
      <circle cx="14" cy="14" r="2.2" fill="#0D9488" />
    </svg>
  );
}

/** 2. Receipt ELA Forensics */
export function ForensicReceiptLensIcon({ className = "h-6 w-6" }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`frl-${uid}`} x1="5" y1="3" x2="22" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0D9488" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      {/* Layer 1: Receipt Document Backplate */}
      <path d="M6 4.5C6 3.67 6.67 3 7.5 3H18.5C19.33 3 20 3.67 20 4.5V23.5L17 21.5L14 23.5L11 21.5L8 23.5L6 22V4.5Z" fill={`url(#frl-${uid})`} />
      {/* Layer 2: Structural Receipt Lines + Forensic Lens */}
      <path d="M6.5 4.5C6.5 3.95 6.95 3.5 7.5 3.5H18.5C19.05 3.5 19.5 3.95 19.5 4.5V22.2L17 20.6L14 22.4L11 20.6L8.5 22.2L6.5 21V4.5Z" stroke="#0F172A" strokeWidth="1.65" strokeLinejoin="round" />
      <path d="M9.5 8.5H16.5M9.5 12H13.5" stroke="#4F46E5" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="18.5" cy="17.5" r="4.5" fill="#FFFFFF" stroke="#0D9488" strokeWidth="1.8" />
      <path d="M21.8 20.8L24.5 23.5" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
      {/* Layer 3: Glowing ELA Pixel Core */}
      <circle cx="18.5" cy="17.5" r="1.7" fill="#4F46E5" />
    </svg>
  );
}

/** 3. Forensic Inspector */
export function DeepVaultInspectIcon({ className = "h-6 w-6" }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`dvi-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      {/* Layer 1: Isometric Vault Layer */}
      <rect x="4" y="6" width="20" height="16" rx="4" fill={`url(#dvi-${uid})`} />
      {/* Layer 2: Structural Network Trace */}
      <rect x="4.5" y="6.5" width="19" height="15" rx="3.5" stroke="#0F172A" strokeWidth="1.65" />
      <path d="M8.5 12H13.5M8.5 16H19.5" stroke="#4F46E5" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M16 12L19.5 12" stroke="#0D9488" strokeWidth="1.7" strokeLinecap="round" />
      {/* Layer 3: Telemetry Accent Node */}
      <circle cx="19.5" cy="12" r="2.1" fill="#0D9488" />
      <circle cx="8.5" cy="12" r="1.4" fill="#4F46E5" />
    </svg>
  );
}

/** 4. IEEE Benchmark */
export function ResearchPulseChartIcon({ className = "h-6 w-6" }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`rpc-${uid}`} x1="4" y1="22" x2="24" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      {/* Layer 1: Chart Area Backplate */}
      <path d="M5 21L10.5 14.5L15.5 17L22.5 8V22H5V21Z" fill={`url(#rpc-${uid})`} />
      {/* Layer 2: Structural Axes & Bars */}
      <path d="M4.5 5.5V22.5H23.5" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 18V14M13 18V11M18 18V8.5" stroke="#0D9488" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M7.5 13L13 10L18.5 7.5L22.5 5.5" stroke="#4F46E5" strokeWidth="1.6" strokeLinecap="round" />
      {/* Layer 3: Peak Precision Node */}
      <circle cx="22.5" cy="5.5" r="2.1" fill="#4F46E5" />
    </svg>
  );
}

/** 5. Intercept Core */
export function InterceptShieldCoreIcon({ className = "h-6 w-6" }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`isc-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.24" />
        </linearGradient>
      </defs>
      {/* Layer 1: Optical Diamond Backplate */}
      <path d="M14 3.5L24.5 14L14 24.5L3.5 14L14 3.5Z" fill={`url(#isc-${uid})`} />
      {/* Layer 2: Precision Cross-Blade */}
      <path d="M14 4.5L23.5 14L14 23.5L4.5 14L14 4.5Z" stroke="#0F172A" strokeWidth="1.65" strokeLinejoin="round" />
      <path d="M6.5 14H21.5" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" />
      {/* Layer 3: Glowing Core */}
      <circle cx="14" cy="14" r="2.6" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="1.8" />
    </svg>
  );
}

/** 6. Verified Safe Prism */
export function VerifiedPrismIcon({ className = "h-6 w-6" }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`vpi-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#0D9488" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      {/* Layer 1: Faceted Crystal Backplate */}
      <path d="M14 3L23.5 8.5V19.5L14 25L4.5 19.5V8.5L14 3Z" fill={`url(#vpi-${uid})`} />
      {/* Layer 2: Crisp Crystal Border & Checkmark */}
      <path d="M14 3.8L22.8 8.9V19.1L14 24.2L5.2 19.1V8.9L14 3.8Z" stroke="#059669" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.5 14.3L12.6 17.4L18.8 11.2" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Layer 3: Glowing Emerald Tip */}
      <circle cx="18.8" cy="11.2" r="1.7" fill="#059669" />
    </svg>
  );
}

/** 7. Untouchable Danger Barrier */
export function DangerBarrierIcon({ className = "h-6 w-6" }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`dbi-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E11D48" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#FB7185" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      {/* Layer 1: Alert Octagon Backplate */}
      <path d="M10 3.5H18L24.5 10V18L18 24.5H10L3.5 18V10L10 3.5Z" fill={`url(#dbi-${uid})`} />
      {/* Layer 2: Laser Block Gate */}
      <path d="M10.2 4.2H17.8L23.8 10.2V17.8L17.8 23.8H10.2L4.2 17.8V10.2L10.2 4.2Z" stroke="#E11D48" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M9.5 9.5L18.5 18.5M18.5 9.5L9.5 18.5" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
      {/* Layer 3: Crimson Interception Node */}
      <circle cx="14" cy="14" r="2.1" fill="#E11D48" />
    </svg>
  );
}

/** 8. Sub-Millisecond Speed Quantum */
export function SpeedQuantumIcon({ className = "h-6 w-6" }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`sqi-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.24" />
        </linearGradient>
      </defs>
      {/* Layer 1: Kinetic Ring Backplate */}
      <circle cx="14" cy="14" r="10" fill={`url(#sqi-${uid})`} />
      {/* Layer 2: Precision Pulse Arc & Bolt */}
      <path d="M6.5 18.5A9 9 0 1 1 21.5 18.5" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M15 7.5L10.5 14.5H14.5L13 20.5L18 13.5H14L15 7.5Z" fill="#0D9488" stroke="#4F46E5" strokeWidth="1.2" strokeLinejoin="round" />
      {/* Layer 3: Glowing Tip */}
      <circle cx="21.5" cy="18.5" r="1.7" fill="#4F46E5" />
    </svg>
  );
}
