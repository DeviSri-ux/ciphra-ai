"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, KeyRound, Lock, Mail, Sparkles } from "lucide-react";
import { PreTapLogo } from "@/components/PreTapLogo";
import { SculptedIconBadge, VerifiedPrismIcon } from "@/components/CiphraIcons";
import { apiDemoLogin } from "@/lib/api";
import {
  clearStaleDemoArtifacts,
  getActiveSession,
  getSupabaseClient,
  isSupabaseConfigured,
  persistDemoSession,
} from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supabaseEnabled = isSupabaseConfigured();

  useEffect(() => {
    clearStaleDemoArtifacts();
    void getActiveSession().then((sess) => {
      if (sess) router.replace("/dashboard");
    });
  }, [router]);

  const handleDemoLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await apiDemoLogin();
    } catch {
      // Allow frontend demo session cookie even if backend is waking up
    }
    persistDemoSession();
    router.push("/dashboard");
  };

  const handleSupabaseAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabaseClient();
    if (!sb) {
      setError(
        "Supabase Auth environment keys are not configured. Use One-Click Demo Admin Login below or set NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      if (mode === "signin") {
        const { error: authErr } = await sb.auth.signInWithPassword({ email, password });
        if (authErr) throw authErr;
        router.push("/dashboard");
      } else {
        const { error: signUpErr } = await sb.auth.signUp({ email, password });
        if (signUpErr) throw signUpErr;
        setMessage("Account created. Check your inbox for verification or sign in directly.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const sb = getSupabaseClient();
    if (!sb) {
      setError("Supabase Google OAuth requires NEXT_PUBLIC_SUPABASE_URL & ANON_KEY.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: oauthErr } = await sb.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (oauthErr) throw oauthErr;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-white flex flex-col justify-center px-4 py-12 overflow-hidden">
      {/* Ultra-Soft Ambient Corner Light Washes (Zero Dots) */}
      <div className="pointer-events-none absolute -top-36 -left-36 h-[420px] w-[420px] rounded-full bg-[#0D9488]/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 -right-36 h-[420px] w-[420px] rounded-full bg-[#4F46E5]/[0.06] blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1]/70 bg-white px-3 py-1.5 text-xs font-bold text-[#475569] shadow-sm transition hover:border-teal-300 hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
            Per-User Isolated Vault
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="tactile-card overflow-hidden rounded-3xl p-6 sm:p-8"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0D9488] via-[#14B8A6] to-[#4F46E5]" />

          <div className="flex flex-col items-center text-center">
            <PreTapLogo size="lg" showSubtitle animated />
            <h1 className="mt-5 text-xl font-extrabold tracking-tight text-[#0F172A]">
              {mode === "signin" ? "Sign in to Ciphra Protection" : "Create Protected Account"}
            </h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Authentication required. Every account starts with 0 records and isolated telemetry.
            </p>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="tactile-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>One-Click Demo Admin Login</span>
            </button>
            <p className="mt-2 text-center font-mono-tech text-[11px] text-[#64748B]">
              Establishes explicit demo session • Redirects to Dashboard
            </p>
          </div>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#64748B] text-center">
              End-to-End Encrypted Session • Zero-Knowledge Sign In
            </span>
            <div className="h-px flex-1 bg-[#E2E8F0]" />
          </div>

          <form onSubmit={handleSupabaseAuth} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                Work or Academic Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@institution.edu.in"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !supabaseEnabled}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              <KeyRound className="h-4 w-4 text-[#4F46E5]" />
              <span>{mode === "signin" ? "Sign In with Email" : "Create Account"}</span>
            </button>
          </form>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading || !supabaseEnabled}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-50"
          >
            <span>Continue with Google OAuth</span>
          </button>

          {!supabaseEnabled && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <SculptedIconBadge tone="emerald" className="!h-9 !w-9 !rounded-xl">
                <VerifiedPrismIcon className="h-5 w-5" />
              </SculptedIconBadge>
              <p className="text-[11px] leading-snug text-[#475569]">
                Encrypted cloud sign-in is inactive in local mode. Use{" "}
                <strong className="text-[#0F172A]">One-Click Demo Admin Login</strong> above.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-3 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs font-semibold text-[#9F1239]">
              {error}
            </div>
          )}

          {message && (
            <div className="mt-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#065F46]">
              {message}
            </div>
          )}

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => setMode((m) => (m === "signin" ? "signup" : "signin"))}
              className="text-xs font-bold text-[#0D9488] hover:underline"
            >
              {mode === "signin"
                ? "Need an account? Switch to Sign Up"
                : "Already have an account? Switch to Sign In"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
