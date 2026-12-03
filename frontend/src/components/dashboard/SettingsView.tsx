"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Globe,
  HeartHandshake,
  Lock,
  Monitor,
  Moon,
  Share2,
  ShieldCheck,
  Sun,
  Trash2,
} from "lucide-react";
import {
  InterceptShieldCoreIcon,
  SculptedIconBadge,
  SettingsControlIcon,
} from "@/components/CiphraIcons";
import type { AppearanceTheme, CiphraSettings } from "@/lib/settings";

interface SettingsViewProps {
  settings: CiphraSettings;
  savedEventCount: number;
  onUpdateSettings: (patch: Partial<CiphraSettings>) => void;
  onClearAllHistory: () => Promise<number>;
}

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  locked?: boolean;
  onToggle?: () => void;
  icon: React.ReactNode;
  badgeText?: string;
}

function SettingToggleRow({
  title,
  description,
  checked,
  locked = false,
  onToggle,
  icon,
  badgeText,
}: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition hover:border-teal-200">
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#CBD5E1]/70 bg-white text-[#0D9488] shadow-sm">
          {icon}
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-extrabold text-[#0F172A]">{title}</h3>
            {badgeText && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                <Lock className="h-2.5 w-2.5" />
                {badgeText}
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-[#475569]">{description}</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={locked}
        onClick={onToggle}
        className={`relative mt-1 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          locked
            ? "cursor-not-allowed bg-emerald-600 opacity-90"
            : checked
            ? "bg-gradient-to-r from-[#0D9488] to-[#4F46E5] shadow-[0_4px_12px_-2px_rgba(13,148,136,0.45)]"
            : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

const APPEARANCE_OPTIONS: {
  id: AppearanceTheme;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "light",
    label: "Pure Daylight White",
    subtitle: "Crisp default studio canvas",
    icon: <Sun className="h-4 w-4 text-amber-500" />,
  },
  {
    id: "dark",
    label: "Midnight Obsidian Dark",
    subtitle: "Low-glare OLED dark vault",
    icon: <Moon className="h-4 w-4 text-indigo-500" />,
  },
  {
    id: "system",
    label: "System Auto",
    subtitle: "Matches OS preference",
    icon: <Monitor className="h-4 w-4 text-teal-600" />,
  },
];

export function SettingsView({
  settings,
  savedEventCount,
  onUpdateSettings,
  onClearAllHistory,
}: SettingsViewProps) {
  const [clearing, setClearing] = useState(false);
  const [clearFeedback, setClearFeedback] = useState<string | null>(null);

  const handleClear = async () => {
    if (clearing) return;
    setClearing(true);
    setClearFeedback(null);
    try {
      const removedCount = await onClearAllHistory();
      setClearFeedback(
        removedCount > 0
          ? `Cleared ${removedCount} scan record${removedCount === 1 ? "" : "s"} from your vault.`
          : "Your vault history is already empty."
      );
    } catch (err) {
      setClearFeedback(err instanceof Error ? err.message : "Could not clear history.");
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="tactile-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <SculptedIconBadge tone="teal">
              <SettingsControlIcon className="h-6 w-6" />
            </SculptedIconBadge>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                Shield Preferences &amp; Zero-Knowledge Controls
              </h2>
              <p className="text-xs text-[#64748B]">
                Configure interception permissions, appearance theme, Family Guard alerts, and vault history.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[11px] font-bold text-[#059669] self-start sm:self-auto">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Zero Chat Logging Active</span>
          </div>
        </div>
      </div>

      {/* 1. Auto Link & Share Interception */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="tactile-card rounded-3xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Share2 className="h-4 w-4 text-[#0D9488]" />
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0D9488]">
            1. Auto Link &amp; Share Interception
          </h3>
        </div>

        <SettingToggleRow
          title="Auto-Intercept Copied Links on Return"
          description="When you switch back to Ciphra AI after copying an SMS, WhatsApp, or UPI link, automatically inspect the extracted URL without saving surrounding message text."
          checked={settings.autoClipboardScan}
          onToggle={() =>
            onUpdateSettings({ autoClipboardScan: !settings.autoClipboardScan })
          }
          icon={<ClipboardCheck className="h-4 w-4" />}
        />

        <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-r from-[#F0FDFA] to-[#EEF2FF]/60 p-4">
          <div className="flex items-start gap-3">
            <SculptedIconBadge tone="indigo" className="!h-9 !w-9 !rounded-xl">
              <InterceptShieldCoreIcon className="h-5 w-5" />
            </SculptedIconBadge>
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-[#0F172A]">
                PWA Share-Sheet Ready (/dashboard share_target)
              </div>
              <p className="text-xs leading-relaxed text-[#475569]">
                Install Ciphra AI to your phone home screen to use Android/OS{" "}
                <strong className="text-[#0F172A]">Share → Ciphra AI</strong> directly from WhatsApp, SMS, or Telegram. Only the link or{" "}
                <code className="font-mono-tech">upi://pay</code> intent is extracted via{" "}
                <code className="font-mono-tech">?shared_url=</code> /{" "}
                <code className="font-mono-tech">?shared_text=</code>.
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 2. Adaptive Appearance */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04 }}
        className="tactile-card rounded-3xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Sun className="h-4 w-4 text-[#4F46E5]" />
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#4F46E5]">
            2. Adaptive Appearance
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {APPEARANCE_OPTIONS.map((opt) => {
            const selected = settings.appearance === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({ appearance: opt.id })}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  selected
                    ? "border-teal-500 bg-gradient-to-br from-[#F0FDFA] to-[#EEF2FF] shadow-[0_8px_20px_-6px_rgba(13,148,136,0.3)]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-teal-300"
                }`}
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#CBD5E1]/70 bg-white shadow-sm">
                  {opt.icon}
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#0F172A]">{opt.label}</div>
                  <div className="mt-0.5 text-[11px] text-[#64748B]">{opt.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* 3. Zero-Knowledge Privacy & Permissions */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="tactile-card rounded-3xl p-5 sm:p-6 space-y-3.5"
      >
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#059669]" />
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#059669]">
            3. Zero-Knowledge Privacy &amp; Permissions
          </h3>
        </div>

        <SettingToggleRow
          title="Strict URL-Only Extraction"
          description="Ciphra strips surrounding personal text, names, and chat sentences before any inspection runs. Only URLs, QR payloads, or upi:// parameters are evaluated."
          checked={true}
          locked={true}
          badgeText="Locked ON"
          icon={<Lock className="h-4 w-4 text-[#059669]" />}
        />

        <SettingToggleRow
          title="External Server IP / ASN Active Probe Permission"
          description="Allows Ciphra to resolve short-URL redirects, hosting IP addresses, and ASN provider telemetry. Turn OFF for strictly offline lexical & eTLD+1 verification."
          checked={settings.allowExternalServerProbe}
          onToggle={() =>
            onUpdateSettings({
              allowExternalServerProbe: !settings.allowExternalServerProbe,
            })
          }
          icon={<Globe className="h-4 w-4" />}
        />

        <SettingToggleRow
          title="Alert Sound & Haptics"
          description="Plays a distinct acoustic warning tone and triggers tactile haptic vibration pulses on mobile devices whenever a phishing or forged receipt threat is blocked."
          checked={settings.alertSoundAndHaptics}
          onToggle={() =>
            onUpdateSettings({
              alertSoundAndHaptics: !settings.alertSoundAndHaptics,
            })
          }
          icon={<BellRing className="h-4 w-4" />}
        />
      </motion.section>

      {/* 4. Opt-In Scan History */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="tactile-card rounded-3xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[#0D9488]" />
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0D9488]">
            4. Opt-In Scan History
          </h3>
        </div>

        <SettingToggleRow
          title="Save Scan History to Vault"
          description="Store inspection verdicts and 1930 evidence dossiers in your isolated account timeline. Disable for ephemeral zero-storage incognito scanning."
          checked={settings.saveScanHistory}
          onToggle={() =>
            onUpdateSettings({ saveScanHistory: !settings.saveScanHistory })
          }
          icon={<Database className="h-4 w-4" />}
        />

        <div className="flex flex-col gap-3 rounded-2xl border border-[#FECDD3] bg-[#FFF1F2]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-extrabold text-[#9F1239]">
              Vault Telemetry Storage ({savedEventCount} saved record{savedEventCount === 1 ? "" : "s"})
            </div>
            <p className="mt-0.5 text-[11px] text-[#881337]">
              Permanently erase all saved URL, UPI, QR, and receipt forensic records from your account.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleClear()}
            disabled={clearing || savedEventCount === 0}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#FDA4AF] bg-white px-4 py-2.5 text-xs font-extrabold text-[#E11D48] shadow-sm transition hover:bg-[#FFE4E6] disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{clearing ? "Clearing Vault..." : "Clear All History Now"}</span>
          </button>
        </div>

        {clearFeedback && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{clearFeedback}</span>
          </div>
        )}
      </motion.section>

      {/* 5. Senior Citizen / Family Guard Mode */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16 }}
        className="tactile-card rounded-3xl p-5 sm:p-6 space-y-3"
      >
        <div className="flex items-center gap-2">
          <HeartHandshake className="h-4 w-4 text-[#E11D48]" />
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#E11D48]">
            5. Senior Citizen / Family Guard Mode
          </h3>
        </div>

        <SettingToggleRow
          title="Family Guard Mode (Enlarged Tamil + English Safety Warnings)"
          description="Displays extra-large, high-contrast bilingual Tamil + English protective guidance on every Center-Screen Interception Alert so parents and elders never tap deceptive payment traps by mistake."
          checked={settings.familyGuardMode}
          onToggle={() =>
            onUpdateSettings({ familyGuardMode: !settings.familyGuardMode })
          }
          icon={<HeartHandshake className="h-4 w-4 text-[#E11D48]" />}
        />
      </motion.section>
    </div>
  );
}
