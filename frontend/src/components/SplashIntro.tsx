"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PreTapLogo } from "./PreTapLogo";

interface SplashIntroProps {
  onComplete?: () => void;
}

export function SplashIntro({ onComplete }: SplashIntroProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: "easeOut" } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFFFF] bg-ambient-mesh px-6 overflow-hidden"
        >
          {/* Ambient Corner Washes */}
          <div className="pointer-events-none absolute -top-28 -left-28 h-80 w-80 rounded-full bg-[#0D9488]/[0.06] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -right-28 h-80 w-80 rounded-full bg-[#4F46E5]/[0.06] blur-3xl" />

          <div className="relative flex flex-col items-center">
            {/* Optical Concentric Pulse Halo */}
            <motion.div
              initial={{ scale: 0.84, opacity: 0.5 }}
              animate={{ scale: [0.86, 1.25, 1.42], opacity: [0.5, 0.18, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
              className="pointer-events-none absolute -inset-6 rounded-[36px] border-2 border-[#0D9488]/25"
            />

            {/* Pure-White Obsidian & Crystal Emblem Showcase */}
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="tactile-card relative z-10 rounded-3xl px-8 py-6 sm:px-10 sm:py-7"
            >
              <PreTapLogo size="lg" showSubtitle animated />
            </motion.div>

            {/* Cryptographic Status Pill */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.35 }}
              className="mt-5 flex items-center gap-2.5 rounded-full border border-[#CBD5E1]/70 bg-white px-4 py-1.5 text-[11px] font-semibold text-[#475569] shadow-sm"
            >
              <motion.span
                animate={{ scale: [1, 1.35, 1] }}
                transition={{ duration: 0.9, repeat: Infinity }}
                className="h-2 w-2 rounded-full bg-[#0D9488]"
              />
              <span className="font-mono-tech tracking-tight">
                CIPHRA CRYPTOGRAPHIC ENGINE ARMED
              </span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
