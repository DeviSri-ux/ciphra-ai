"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";

interface PreTapLogoProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  compact?: boolean;
  animated?: boolean;
  className?: string;
}

const CIPH_LETTERS = ["C", "i", "p", "h"];
const RA_LETTERS = ["r", "a"];

// Stage 4 (1.10s–1.75s): Letter-by-letter staggered reveal
const wordContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 1.1,
      staggerChildren: 0.05,
    },
  },
};

const letterVariants = {
  hidden: { opacity: 0, y: 10, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      type: "spring" as const,
      stiffness: 360,
      damping: 26,
    },
  },
};

const VERNIER_TICKS = [0, 45, 90, 135, 180, 225, 270, 315];

export function PreTapLogo({
  size = "md",
  showSubtitle = false,
  compact = false,
  animated = false,
  className = "",
}: PreTapLogoProps) {
  const uid = useId().replace(/:/g, "");
  const iconDim = size === "sm" ? 36 : size === "lg" ? 58 : 44;
  const wordmarkSize =
    size === "sm" ? "text-[18px]" : size === "lg" ? "text-[28px]" : "text-[21px]";

  return (
    <div className={`group/logo inline-flex items-center gap-3 select-none ${className}`}>
      {/* 3D Faceted Obsidian & Optical Crystal Cryptographic Emblem */}
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 overflow-visible"
      >
        <defs>
          <linearGradient id={`obsBase-${uid}`} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="55%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#070B14" />
          </linearGradient>

          <linearGradient id={`facetTeal-${uid}`} x1="18" y1="12" x2="44" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#2DD4BF" />
          </linearGradient>

          <linearGradient id={`facetCyan-${uid}`} x1="14" y1="18" x2="25" y2="33" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>

          <linearGradient id={`facetIndigo-${uid}`} x1="14" y1="32" x2="25" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>

          <linearGradient id={`facetViolet-${uid}`} x1="18" y1="40" x2="44" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>

          <radialGradient id={`coreGlow-${uid}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`diamondFill-${uid}`} x1="30" y1="26" x2="41" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#5EEAD4" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>

          <linearGradient id={`laserBeam-${uid}`} x1="58" y1="32" x2="35" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.15" />
            <stop offset="60%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#ECFEFF" />
          </linearGradient>
        </defs>

        {/* Stage 1 (0.0s–0.45s): Obsidian octagon frame enters with 3D perspective + perimeter draw */}
        <motion.g
          initial={animated ? { rotateX: 16, scale: 0.84, opacity: 0 } : false}
          animate={animated ? { rotateX: 0, scale: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "32px 32px", transformPerspective: 800 }}
        >
          <path
            d="M19.5 4.5H44.5L59.5 19.5V44.5L44.5 59.5H19.5L4.5 44.5V19.5L19.5 4.5Z"
            fill={`url(#obsBase-${uid})`}
            stroke="#334155"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M20.6 7.2H43.4L56.8 20.6V43.4L43.4 56.8H20.6L7.2 43.4V20.6L20.6 7.2Z"
            stroke="#475569"
            strokeOpacity="0.38"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
        </motion.g>

        {/* Luminous #2DD4BF Perimeter Draw around Obsidian Shield */}
        {animated && (
          <motion.path
            d="M19.5 4.5H44.5L59.5 19.5V44.5L44.5 59.5H19.5L4.5 44.5V19.5L19.5 4.5Z"
            fill="none"
            stroke="#2DD4BF"
            strokeWidth="1.9"
            strokeLinejoin="round"
            strokeDasharray="192"
            initial={{ strokeDashoffset: 192, opacity: 0.95 }}
            animate={{ strokeDashoffset: 0, opacity: [0.95, 0.85, 0.25] }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
          />
        )}

        {/* Stage 2 (0.35s–0.85s): Cryptographic vernier ring spins (-140 -> 0) with spring detent */}
        <motion.g
          initial={animated ? { rotate: -140, opacity: 0 } : false}
          animate={animated ? { rotate: 0, opacity: 1 } : undefined}
          transition={{ type: "spring", stiffness: 180, damping: 18, delay: 0.35 }}
          className="transition-transform duration-700 ease-out group-hover/logo:rotate-45"
          style={{ transformOrigin: "32px 32px" }}
        >
          <circle
            cx="32"
            cy="32"
            r="21.5"
            stroke="#2DD4BF"
            strokeOpacity="0.48"
            strokeWidth="0.9"
            strokeDasharray="4 3.5"
          />
          {VERNIER_TICKS.map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="8.8"
              x2="32"
              y2="11.2"
              stroke="#2DD4BF"
              strokeOpacity="0.55"
              strokeWidth="1"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
        </motion.g>

        {/* Shadow Cutout Backing */}
        <path
          d="M25.5 23.8L21.5 32L25.5 40.2L34.5 44.5L40.5 40.5L34.5 46L18.5 46.5L13.2 32L18.5 17.5L34.5 18L40.5 23.5L34.5 19.5L25.5 23.8Z"
          fill="#020617"
          fillOpacity="0.65"
        />

        {/* Stage 3 (0.75s–1.25s): 4 Crystal "C" facets converge inward */}
        <motion.path
          d="M44.5 18.2L34.2 12.2L19 18L25.4 24L34.2 20L40.2 24.2L44.5 18.2Z"
          fill={`url(#facetTeal-${uid})`}
          stroke="#99F6E4"
          strokeOpacity="0.45"
          strokeWidth="0.7"
          strokeLinejoin="round"
          initial={animated ? { opacity: 0, x: 10, y: -12, scale: 0.88 } : false}
          animate={animated ? { opacity: 1, x: 0, y: 0, scale: 1 } : undefined}
          transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.75 }}
        />

        <motion.path
          d="M19 18L13.8 32H22L25.4 24L19 18Z"
          fill={`url(#facetCyan-${uid})`}
          stroke="#A5F3FC"
          strokeOpacity="0.45"
          strokeWidth="0.7"
          strokeLinejoin="round"
          initial={animated ? { opacity: 0, x: -12, y: -6, scale: 0.88 } : false}
          animate={animated ? { opacity: 1, x: 0, y: 0, scale: 1 } : undefined}
          transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.82 }}
        />

        <motion.path
          d="M13.8 32L19 46L25.4 40L22 32H13.8Z"
          fill={`url(#facetIndigo-${uid})`}
          stroke="#C7D2FE"
          strokeOpacity="0.35"
          strokeWidth="0.7"
          strokeLinejoin="round"
          initial={animated ? { opacity: 0, x: -12, y: 6, scale: 0.88 } : false}
          animate={animated ? { opacity: 1, x: 0, y: 0, scale: 1 } : undefined}
          transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.88 }}
        />

        <motion.path
          d="M19 46L34.2 51.8L44.5 45.8L40.2 39.8L34.2 44L25.4 40L19 46Z"
          fill={`url(#facetViolet-${uid})`}
          stroke="#C7D2FE"
          strokeOpacity="0.4"
          strokeWidth="0.7"
          strokeLinejoin="round"
          initial={animated ? { opacity: 0, x: 10, y: 12, scale: 0.88 } : false}
          animate={animated ? { opacity: 1, x: 0, y: 0, scale: 1 } : undefined}
          transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.94 }}
        />

        {/* Optical Core Diamond + Radial Cyan-Emerald Shockwave Ring */}
        <circle cx="35.5" cy="32" r="10.5" fill={`url(#coreGlow-${uid})`} />

        {animated && (
          <motion.circle
            cx="35.5"
            cy="32"
            r="9"
            fill="none"
            stroke="#2DD4BF"
            strokeWidth="1.8"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [0.4, 2.2], opacity: [0.85, 0] }}
            transition={{ duration: 0.55, delay: 0.98, ease: "easeOut" }}
            style={{ transformOrigin: "35.5px 32px" }}
          />
        )}

        <motion.path
          d="M35.5 26.2L41.3 32L35.5 37.8L29.7 32L35.5 26.2Z"
          fill={`url(#diamondFill-${uid})`}
          stroke="#CCFBF1"
          strokeWidth="0.9"
          strokeLinejoin="round"
          initial={animated ? { scale: 0, opacity: 0 } : false}
          animate={animated ? { scale: 1, opacity: 1 } : undefined}
          transition={{ type: "spring", stiffness: 420, damping: 20, delay: 0.95 }}
          style={{ transformOrigin: "35.5px 32px" }}
        />

        {/* Horizontal Laser Sweep into Central Diamond Core */}
        <motion.line
          x1="58"
          y1="32"
          x2="36"
          y2="32"
          stroke={`url(#laserBeam-${uid})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeDasharray={animated ? "24" : undefined}
          initial={animated ? { strokeDashoffset: 24, opacity: 0 } : false}
          animate={animated ? { strokeDashoffset: 0, opacity: 1 } : undefined}
          transition={{ duration: 0.28, delay: 1.0, ease: "easeOut" }}
        />
        <motion.line
          x1="55"
          y1="32"
          x2="37.5"
          y2="32"
          stroke="#ECFEFF"
          strokeOpacity="0.9"
          strokeWidth="0.85"
          strokeLinecap="round"
          initial={animated ? { opacity: 0 } : false}
          animate={animated ? { opacity: 1 } : undefined}
          transition={{ duration: 0.2, delay: 1.06 }}
        />
      </svg>

      {/* Stage 4 (1.10s–1.75s): Letter-by-Letter Kinetic "Ciphra" Wordmark + AI Pill */}
      {!compact && (
        <div className="flex flex-col leading-none">
          {animated ? (
            <motion.div
              variants={wordContainerVariants}
              initial="hidden"
              animate="visible"
              className="flex items-start gap-1.5"
            >
              <span className={`inline-flex font-extrabold tracking-[-0.035em] text-[#0F172A] ${wordmarkSize}`}>
                {CIPH_LETTERS.map((ch, idx) => (
                  <motion.span key={`ciph-${idx}`} variants={letterVariants} className="inline-block">
                    {ch}
                  </motion.span>
                ))}
                {RA_LETTERS.map((ch, idx) => (
                  <motion.span
                    key={`ra-${idx}`}
                    variants={letterVariants}
                    className="inline-block bg-gradient-to-r from-[#0D9488] to-[#4F46E5] bg-clip-text text-transparent"
                  >
                    {ch}
                  </motion.span>
                ))}
              </span>
              <motion.span
                variants={letterVariants}
                className="mt-0.5 inline-flex items-center rounded-md border border-[#99F6E4] bg-gradient-to-r from-[#F0FDFA] to-[#EEF2FF] px-1.5 py-0.5 font-mono-tech text-[9px] font-extrabold uppercase tracking-wider text-[#0F766E]"
              >
                AI
              </motion.span>
            </motion.div>
          ) : (
            <div className="flex items-start gap-1.5">
              <span className={`font-extrabold tracking-[-0.035em] text-[#0F172A] ${wordmarkSize}`}>
                Ciph
                <span className="bg-gradient-to-r from-[#0D9488] to-[#4F46E5] bg-clip-text text-transparent">
                  ra
                </span>
              </span>
              <span className="mt-0.5 inline-flex items-center rounded-md border border-[#99F6E4] bg-gradient-to-r from-[#F0FDFA] to-[#EEF2FF] px-1.5 py-0.5 font-mono-tech text-[9px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                AI
              </span>
            </div>
          )}

          {showSubtitle && (
            <motion.span
              initial={animated ? { opacity: 0, y: 4 } : false}
              animate={animated ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.35, delay: 1.48 }}
              className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]"
            >
              PRE-TAP INTERCEPT GATE
            </motion.span>
          )}
        </div>
      )}
    </div>
  );
}
