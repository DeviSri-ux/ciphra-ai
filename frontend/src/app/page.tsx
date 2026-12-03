"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Zap } from "lucide-react";
import { HeroInteractiveTheater } from "@/components/HeroInteractiveTheater";
import { PreTapLogo } from "@/components/PreTapLogo";
import {
  DangerBarrierIcon,
  ForensicReceiptLensIcon,
  InterceptShieldCoreIcon,
  OpticalLinkRadarIcon,
  SculptedIconBadge,
  SpeedQuantumIcon,
  VerifiedPrismIcon,
} from "@/components/CiphraIcons";
import { SplashIntro } from "@/components/SplashIntro";
import { clearStaleDemoArtifacts, getActiveSession } from "@/lib/auth";

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    clearStaleDemoArtifacts();
  }, []);

  const handleProtectedAction = async () => {
    const sess = await getActiveSession();
    if (sess) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0F172A]">
      <SplashIntro />

      {/* Floating Pure-White Glass Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/">
            <PreTapLogo size="md" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => void handleProtectedAction()}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-bold text-[#334155] hover:bg-white shadow-sm transition"
            >
              <Zap className="h-3.5 w-3.5 text-[#0D9488]" />
              <span>Test a Link Now</span>
            </button>
            <Link
              href="/login"
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 sm:px-3.5 py-2 text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC] shadow-sm transition whitespace-nowrap"
            >
              Sign In
            </Link>
            <button
              type="button"
              onClick={() => void handleProtectedAction()}
              className="tactile-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3 sm:px-4 py-2 text-xs font-bold whitespace-nowrap"
            >
              <span className="sm:hidden">Dashboard</span>
              <span className="hidden sm:inline">Open Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-14 sm:pb-24">
        {/* Hero Section: Interactive 3D-Tilted Smartphone Pre-Tap Theater */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#99F6E4] bg-gradient-to-r from-[#F0FDFA] to-[#EEF2FF] px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-[#0F766E] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#0D9488]" />
              <span>Real-Time Pre-Tap Mobile &amp; Web Firewall</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-[-0.025em] text-[#0F172A] sm:text-4xl lg:text-5xl leading-tight">
              Stop{" "}
              <span className="bg-gradient-to-r from-[#0D9488] to-[#4F46E5] bg-clip-text text-transparent">
                Untouchable
              </span>{" "}
              Fake Links &amp; Forged Payment Receipts Before Your Finger Taps
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
              Ciphra AI sweeps incoming SMS links, malicious QRishing codes, deceptive{" "}
              <code className="font-mono-tech text-xs rounded bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 text-[#0F172A]">
                upi://pay
              </code>{" "}
              refund prompts, and tampered payment screenshots with sub-millisecond optical verification—blocking zero-day traps while letting official{" "}
              <code className="font-mono-tech text-xs rounded bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 text-[#0F766E]">
                .gov.in
              </code>
              ,{" "}
              <code className="font-mono-tech text-xs rounded bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 text-[#0F766E]">
                .bank.in
              </code>
              , and college links pass cleanly.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => void handleProtectedAction()}
                className="tactile-btn-primary inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold"
              >
                <span>Launch Protection Shield</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => void handleProtectedAction()}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] shadow-sm transition hover:bg-[#F8FAFC] hover:-translate-y-0.5"
              >
                <Zap className="h-4 w-4 text-[#0D9488]" />
                <span>Test a Link Now</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <motion.div
                whileHover={{ y: -2 }}
                className="tactile-card rounded-2xl p-3.5"
              >
                <div className="font-mono-tech text-lg font-extrabold text-[#0D9488]">
                  &lt; 2 ms
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[#64748B]">
                  CPU Pre-Tap Gate
                </div>
              </motion.div>
              <motion.div
                whileHover={{ y: -2 }}
                className="tactile-card rounded-2xl p-3.5"
              >
                <div className="font-mono-tech text-lg font-extrabold text-[#4F46E5]">
                  eTLD+1
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[#64748B]">
                  Right-Anchored C0/C1
                </div>
              </motion.div>
              <motion.div
                whileHover={{ y: -2 }}
                className="tactile-card rounded-2xl p-3.5"
              >
                <div className="font-mono-tech text-lg font-extrabold text-[#059669]">
                  Q=90 ELA
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[#64748B]">
                  Receipt Forensics
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right Column: Interactive 3D-Tilted Smartphone Theater */}
          <div className="lg:col-span-6">
            <HeroInteractiveTheater />
          </div>
        </section>

        {/* 3-Step Protection Flow Strip */}
        <section id="how-it-works" className="mt-16">
          <div className="mb-6">
            <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#4F46E5]">
              Pre-Tap Optical Architecture
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A]">
              How Ciphra Protects You in &lt;3ms
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <motion.div whileHover={{ y: -3 }} className="tactile-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <SculptedIconBadge tone="teal">
                  <OpticalLinkRadarIcon className="h-6 w-6" />
                </SculptedIconBadge>
                <span className="font-mono-tech rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700">
                  STEP 01 · &lt;0.8ms
                </span>
              </div>
              <h3 className="mt-4 text-sm font-extrabold text-[#0F172A]">
                Zero-Knowledge Pre-Tap Intercept
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Extracts only the suspicious URL, QR payload, or UPI intent from shared alerts or clipboard events—never logging your chat messages.
              </p>
            </motion.div>

            <motion.div whileHover={{ y: -3 }} className="tactile-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <SculptedIconBadge tone="indigo">
                  <SpeedQuantumIcon className="h-6 w-6" />
                </SculptedIconBadge>
                <span className="font-mono-tech rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                  STEP 02 · &lt;1.4ms
                </span>
              </div>
              <h3 className="mt-4 text-sm font-extrabold text-[#0F172A]">
                Right-Anchored eTLD+1 &amp; ELA Audit
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Unrolls redirect chains, checks right-anchored <code className="font-mono-tech">.gov.in</code> / <code className="font-mono-tech">.bank.in</code> ownership, and scans receipts with Q=90 Error Level Analysis.
              </p>
            </motion.div>

            <motion.div whileHover={{ y: -3 }} className="tactile-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <SculptedIconBadge tone="emerald">
                  <InterceptShieldCoreIcon className="h-6 w-6" />
                </SculptedIconBadge>
                <span className="font-mono-tech rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  STEP 03 · &lt;3.0ms
                </span>
              </div>
              <h3 className="mt-4 text-sm font-extrabold text-[#0F172A]">
                Plain-Language Block &amp; 1930 Dossier
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Flashes a clear 3-point block screen with optional Family Guard warnings and compiles an instant <code className="font-mono-tech">1930</code> Cyber-Crime Evidence Dossier.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Informational Architecture Capabilities (Zero Public Sandbox — Sign-In Protected Scanning) */}
        <section id="core-defenses" className="mt-16">
          <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0D9488]">
                What Ciphra AI Protects
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A]">
                Four Pre-Tap Defense Layers Built for Real-World Threat Telemetry
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <motion.div whileHover={{ y: -3 }} className="tactile-card rounded-2xl p-5">
              <SculptedIconBadge tone="teal">
                <InterceptShieldCoreIcon className="h-6 w-6" />
              </SculptedIconBadge>
              <h3 className="mt-4 text-sm font-extrabold text-[#0F172A]">
                Pre-Tap Notification Interception
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Delivers immediate center-screen flash blocks and native OS push warnings before a malicious link or QR payload ever opens in your browser.
              </p>
            </motion.div>

            <motion.div whileHover={{ y: -3 }} className="tactile-card rounded-2xl p-5">
              <SculptedIconBadge tone="crimson">
                <DangerBarrierIcon className="h-6 w-6" />
              </SculptedIconBadge>
              <h3 className="mt-4 text-sm font-extrabold text-[#0F172A]">
                .gov.in &amp; .bank.in Subdomain Spoof Guard
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Unrolls shortened URLs and open redirects, then performs right-anchored <code className="font-mono-tech">eTLD+1</code> ownership checks to catch spoofed government and banking lookalikes.
              </p>
            </motion.div>

            <motion.div whileHover={{ y: -3 }} className="tactile-card rounded-2xl p-5">
              <SculptedIconBadge tone="indigo">
                <ForensicReceiptLensIcon className="h-6 w-6" />
              </SculptedIconBadge>
              <h3 className="mt-4 text-sm font-extrabold text-[#0F172A]">
                Fake UPI &amp; Receipt ELA Verification
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Stops deceptive <code className="font-mono-tech">upi://pay</code> refund traps before the PIN screen and exposes forged payment screenshots using Q=90 JPEG Error Level Analysis.
              </p>
            </motion.div>

            <motion.div whileHover={{ y: -3 }} className="tactile-card rounded-2xl p-5">
              <SculptedIconBadge tone="emerald">
                <VerifiedPrismIcon className="h-6 w-6" />
              </SculptedIconBadge>
              <h3 className="mt-4 text-sm font-extrabold text-[#0F172A]">
                Zero-False-Positive Institutional Whitelisting
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Verified <code className="font-mono-tech">C0</code> official portals (<code className="font-mono-tech">.gov.in</code>, <code className="font-mono-tech">.bank.in</code>) and <code className="font-mono-tech">C1</code> college, workplace, and hackathon links pass uninterrupted.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Privacy Guarantee Banner */}
        <section id="privacy-guarantee" className="mt-16">
          <div className="tactile-card flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="max-w-2xl space-y-1.5">
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#059669]">
                Zero-Knowledge Privacy Guarantee
              </span>
              <h3 className="text-lg font-extrabold text-[#0F172A]">
                Strict URL-Only Inspection — Zero Chat-Message Logging
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[#475569]">
                Ciphra AI extracts only actionable links, payment intents, and forensic image pixels inside your signed-in vault. Opt-out of scan history or toggle external server probes at any time.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleProtectedAction()}
              className="tactile-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold"
            >
              <span>Launch Protection Shield</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </main>

      {/* Official Brand Footer */}
      <footer className="border-t border-slate-200/80 bg-[#F8FAFC]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <PreTapLogo size="md" />
            <p className="text-xs font-semibold text-[#475569]">
              Zero chat-message logging · Privacy-first pre-tap protection
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-bold text-[#334155]">
            <a href="#how-it-works" className="hover:text-[#0D9488] transition">
              How It Works
            </a>
            <a href="#core-defenses" className="hover:text-[#0D9488] transition">
              Core Defenses
            </a>
            <a href="#privacy-guarantee" className="hover:text-[#0D9488] transition">
              Privacy Guarantee
            </a>
            <button
              type="button"
              onClick={() => void handleProtectedAction()}
              className="text-[#0D9488] hover:text-[#4F46E5] transition"
            >
              Launch Shield
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
