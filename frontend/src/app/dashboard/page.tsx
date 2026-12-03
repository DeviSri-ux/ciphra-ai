"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BellRing,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  User,
} from "lucide-react";
import { CenterFlashAlert } from "@/components/CenterFlashAlert";
import { PreTapLogo } from "@/components/PreTapLogo";
import {
  DeepVaultInspectIcon,
  ForensicReceiptLensIcon,
  OpticalLinkRadarIcon,
  ResearchPulseChartIcon,
  SettingsControlIcon,
} from "@/components/CiphraIcons";
import { BenchmarkView } from "@/components/dashboard/BenchmarkView";
import { ForensicsInspectorView } from "@/components/dashboard/ForensicsInspectorView";
import { LinkQrScannerView } from "@/components/dashboard/LinkQrScannerView";
import { ReceiptForensicsView } from "@/components/dashboard/ReceiptForensicsView";
import { SettingsView } from "@/components/dashboard/SettingsView";
import { SummaryStrip } from "@/components/dashboard/SummaryStrip";
import {
  apiDeleteEvent,
  apiDemoLogout,
  apiGetLatestBenchmark,
  apiGetUserStats,
  apiListEvents,
  apiScanLink,
} from "@/lib/api";
import {
  isLiveOsNotificationSupported,
  requestLiveOsPermission,
  triggerLiveOsPushNotification,
} from "@/lib/audio";
import { getActiveSession, signOutSession } from "@/lib/auth";
import {
  applyAppearanceTheme,
  DEFAULT_CIPHRA_SETTINGS,
  extractUrlFromSharedText,
  loadSettings,
  saveSettings,
  type CiphraSettings,
} from "@/lib/settings";
import type {
  BenchmarkRunResponse,
  PreTapUserSession,
  ScanEventResponse,
  UserStatsResponse,
} from "@/lib/types";

type DashboardTab = "link_qr" | "receipt" | "forensics" | "benchmark" | "settings";

const NAV_ITEMS: {
  id: DashboardTab;
  label: string;
  mobileLabel: string;
  renderIcon: (cls?: string, active?: boolean) => React.ReactNode;
}[] = [
  {
    id: "link_qr",
    label: "Link & QR Radar",
    mobileLabel: "Link/QR",
    renderIcon: (cls, active) => <OpticalLinkRadarIcon className={cls} active={active} />,
  },
  {
    id: "receipt",
    label: "Receipt ELA",
    mobileLabel: "Receipt",
    renderIcon: (cls, active) => <ForensicReceiptLensIcon className={cls} active={active} />,
  },
  {
    id: "forensics",
    label: "Forensic Inspector",
    mobileLabel: "Forensics",
    renderIcon: (cls, active) => <DeepVaultInspectIcon className={cls} active={active} />,
  },
  {
    id: "benchmark",
    label: "IEEE Benchmark",
    mobileLabel: "Benchmark",
    renderIcon: (cls, active) => <ResearchPulseChartIcon className={cls} active={active} />,
  },
  {
    id: "settings",
    label: "Settings",
    mobileLabel: "Settings",
    renderIcon: (cls, active) => <SettingsControlIcon className={cls} active={active} />,
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<PreTapUserSession | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [activeTab, setActiveTab] = useState<DashboardTab>("link_qr");
  const [isCollapsed, setIsCollapsed] = useState(false);

  const [stats, setStats] = useState<UserStatsResponse>({
    user_id: "",
    total_scans: 0,
    safe_count: 0,
    caution_count: 0,
    threat_count: 0,
    forged_receipt_count: 0,
    safe_percentage: 0,
    threat_percentage: 0,
    mean_latency_ms: 0,
  });
  const [events, setEvents] = useState<ScanEventResponse[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<ScanEventResponse | null>(null);
  const [latestBenchmark, setLatestBenchmark] = useState<BenchmarkRunResponse | null>(null);

  const [flashEvent, setFlashEvent] = useState<ScanEventResponse | null>(null);
  const [flashOpen, setFlashOpen] = useState(false);

  const [notifStatus, setNotifStatus] = useState<NotificationPermission | "unsupported">("default");
  const [settings, setSettings] = useState<CiphraSettings>(DEFAULT_CIPHRA_SETTINGS);
  const lastClipboardRef = useRef<string>("");
  const shareTargetHandledRef = useRef(false);

  const loadUserWorkspace = useCallback(async (sess: PreTapUserSession) => {
    const [uStats, uEvents, uBench] = await Promise.all([
      apiGetUserStats(sess),
      apiListEvents(sess, 80),
      apiGetLatestBenchmark(sess),
    ]);
    setStats(uStats);
    setEvents(uEvents);
    setLatestBenchmark(uBench);
  }, []);

  const handleScanComplete = useCallback(
    (event: ScanEventResponse) => {
      if (settings.saveScanHistory) {
        setEvents((prev) => [event, ...prev.filter((e) => e.id !== event.id)]);
      }
      setSelectedEvent(event);
      setFlashEvent(event);
      setFlashOpen(true);
      if (session) {
        void apiGetUserStats(session).then(setStats);
      }
    },
    [session, settings.saveScanHistory]
  );

  const handleInspectEvent = useCallback((event: ScanEventResponse) => {
    setSelectedEvent(event);
    setActiveTab("forensics");
  }, []);

  useEffect(() => {
    const loaded = loadSettings();
    setSettings(loaded);
    applyAppearanceTheme(loaded.appearance);

    if (isLiveOsNotificationSupported()) {
      setNotifStatus(Notification.permission);
    } else {
      setNotifStatus("unsupported");
    }

    void getActiveSession().then((sess) => {
      if (!sess) {
        router.replace("/login");
        return;
      }
      setSession(sess);
      setCheckingAuth(false);
      void loadUserWorkspace(sess);

      // PWA Share-Target Interception (?shared_url=... or ?shared_text=...)
      if (!shareTargetHandledRef.current && typeof window !== "undefined") {
        const sp = new URLSearchParams(window.location.search);
        const sharedRaw =
          sp.get("shared_url") || sp.get("shared_text") || sp.get("shared_title") || "";
        const extracted = extractUrlFromSharedText(sharedRaw);
        if (sharedRaw) {
          shareTargetHandledRef.current = true;
          window.history.replaceState({}, "", "/dashboard");
          if (extracted) {
            void apiScanLink({
              target: extracted,
              scanType: extracted.toLowerCase().startsWith("upi://") ? "UPI" : "LINK",
              persist: loaded.saveScanHistory,
              allowNetwork: loaded.allowExternalServerProbe,
              session: sess,
            }).then((event) => {
              if (loaded.saveScanHistory) {
                setEvents((prev) => [event, ...prev.filter((e) => e.id !== event.id)]);
              }
              setSelectedEvent(event);
              setFlashEvent(event);
              setFlashOpen(true);
              void apiGetUserStats(sess).then(setStats);
              triggerLiveOsPushNotification(event, (ev) => {
                setSelectedEvent(ev);
                setActiveTab("forensics");
              });
            });
          }
        }
      }
    });
  }, [router, loadUserWorkspace]);

  // Keep System Auto theme synchronized with OS preference
  useEffect(() => {
    applyAppearanceTheme(settings.appearance);
    if (settings.appearance !== "system" || typeof window === "undefined") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyAppearanceTheme("system");
    mql.addEventListener("change", listener);
    return () => mql.removeEventListener("change", listener);
  }, [settings.appearance]);

  // Auto-Intercept Copied Links on Return (window focus)
  useEffect(() => {
    if (!settings.autoClipboardScan || !session || typeof window === "undefined") return;
    const onFocus = async () => {
      try {
        if (!navigator.clipboard?.readText) return;
        const text = await navigator.clipboard.readText();
        const extracted = extractUrlFromSharedText(text);
        if (!extracted || extracted === lastClipboardRef.current) return;
        lastClipboardRef.current = extracted;
        const event = await apiScanLink({
          target: extracted,
          scanType: extracted.toLowerCase().startsWith("upi://") ? "UPI" : "LINK",
          persist: settings.saveScanHistory,
          allowNetwork: settings.allowExternalServerProbe,
          session,
        });
        handleScanComplete(event);
        triggerLiveOsPushNotification(event, handleInspectEvent);
      } catch {
        // Ignore clipboard permission denials cleanly
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [
    settings.autoClipboardScan,
    settings.saveScanHistory,
    settings.allowExternalServerProbe,
    session,
    handleScanComplete,
    handleInspectEvent,
  ]);

  const handleUpdateSettings = (patch: Partial<CiphraSettings>) => {
    setSettings((prev) => saveSettings({ ...prev, ...patch }));
  };

  const handleEnableOsAlerts = async () => {
    const perm = await requestLiveOsPermission();
    setNotifStatus(perm);
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!session) return;
    await apiDeleteEvent(eventId, session);
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    if (selectedEvent?.id === eventId) {
      setSelectedEvent(null);
    }
    const freshStats = await apiGetUserStats(session);
    setStats(freshStats);
  };

  const handleClearAllHistory = async (): Promise<number> => {
    if (!session) return 0;
    const allEvents = await apiListEvents(session, 200);
    await Promise.all(allEvents.map((ev) => apiDeleteEvent(ev.id, session)));
    setEvents([]);
    setSelectedEvent(null);
    const freshStats = await apiGetUserStats(session);
    setStats(freshStats);
    return allEvents.length;
  };

  const handleSignOut = async () => {
    await apiDemoLogout();
    await signOutSession();
    router.push("/login");
  };

  if (checkingAuth || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFFFF]">
        <div className="tactile-card rounded-2xl px-6 py-4 text-xs font-bold text-[#475569]">
          Verifying Ciphra workspace session...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ambient-mesh text-[#0F172A] flex">
      {/* Center-Screen Flash Interception Modal */}
      <CenterFlashAlert
        event={flashEvent}
        open={flashOpen}
        familyGuardMode={settings.familyGuardMode}
        soundAndHaptics={settings.alertSoundAndHaptics}
        onClose={() => setFlashOpen(false)}
        onInspect={handleInspectEvent}
      />

      {/* Interactive Collapsible Pure-White Left Sidebar (256px Expanded <-> 80px Icons-Only Rail) */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 80 : 256 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className="relative hidden md:flex flex-col shrink-0 bg-white border-r border-slate-200/80 sticky top-0 h-screen z-30 shadow-[4px_0_24px_-12px_rgba(15,23,42,0.06)]"
      >
        {/* Circular Collapse / Expand Toggle Mounted on Right Edge */}
        <button
          type="button"
          onClick={() => setIsCollapsed((c) => !c)}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3.5 top-6 z-40 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition hover:border-teal-300 hover:text-teal-700"
        >
          {isCollapsed ? (
            <ChevronsRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronsLeft className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Top Brand Logo (Compact Prism Emblem when Collapsed) */}
        <div
          className={`flex h-[68px] items-center border-b border-slate-200/70 transition-all ${
            isCollapsed ? "justify-center px-2" : "px-5"
          }`}
        >
          <Link href="/" className="flex items-center justify-center">
            <PreTapLogo size="sm" showSubtitle={!isCollapsed} compact={isCollapsed} />
          </Link>
        </div>

        {/* Navigation Items with Smooth layoutId Active Highlight + Hover Tooltips in Compact Mode */}
        <nav aria-label="Console navigation" className="flex-1 space-y-1.5 p-3">
          {!isCollapsed && (
            <div className="px-2.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#94A3B8] whitespace-nowrap">
              Security Modules
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <div key={item.id} className="relative group">
                <button
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-label={item.label}
                  className={`relative flex w-full items-center rounded-2xl py-2.5 text-xs transition-colors ${
                    isCollapsed ? "justify-center px-0" : "gap-3 pl-4 pr-3.5"
                  } ${
                    active
                      ? "font-bold text-white"
                      : "font-semibold text-[#475569] hover:bg-slate-100/80 hover:text-[#0F172A]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ciphraActiveBeacon"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-teal-600 to-indigo-600 shadow-[0_8px_20px_-4px_rgba(13,148,136,0.45)]"
                    />
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-1.5 top-1/2 -translate-y-1/2 z-10 w-1 h-6 rounded-full bg-cyan-300 shadow-[0_0_10px_#67E8F9]"
                    />
                  )}
                  <span
                    className={`relative z-10 flex items-center ${
                      isCollapsed ? "justify-center" : "gap-3 min-w-0"
                    }`}
                  >
                    {item.renderIcon("h-5 w-5 shrink-0", active)}
                    {!isCollapsed && (
                      <span className="truncate whitespace-nowrap">{item.label}</span>
                    )}
                  </span>
                </button>

                {/* Sleek Floating Hover Tooltip when Collapsed */}
                {isCollapsed && (
                  <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 opacity-0 shadow-lg transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100">
                    {item.label}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom User Session + Sign Out (Compact Avatar & Icon when Collapsed) */}
        <div className="border-t border-slate-200/80 p-3 space-y-2.5">
          {isCollapsed ? (
            <div className="flex flex-col items-center gap-2">
              <div
                title={session.email}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#CBD5E1]/70 bg-gradient-to-br from-[#F0FDFA] to-[#EEF2FF] text-[#4F46E5] shadow-sm"
              >
                <User className="h-4 w-4" />
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign Out"
                aria-label="Sign Out"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] shadow-sm transition hover:border-[#FECDD3] hover:bg-[#FFF1F2] hover:text-[#E11D48]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-[#CBD5E1]/70 bg-[#F8FAFC] p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                  <User className="h-3.5 w-3.5 text-[#4F46E5] shrink-0" />
                  <span className="truncate">{session.email}</span>
                </div>
                <div className="mt-1 truncate font-mono-tech text-[10px] font-semibold text-[#64748B]">
                  ID: {session.userId}
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs font-bold text-[#475569] shadow-sm transition hover:border-[#FECDD3] hover:bg-[#FFF1F2] hover:text-[#E11D48]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </>
          )}
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 pb-24 md:pb-8">
        {/* Clean Top Context Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/70 bg-white/85 px-3.5 py-2.5 md:h-[68px] md:px-6 md:py-0 backdrop-blur-xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link href="/" className="md:hidden inline-flex items-center gap-2 min-w-0">
              <PreTapLogo size="sm" compact />
              <span className="text-sm font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap">
                Ciph<span className="bg-gradient-to-r from-[#0D9488] to-[#4F46E5] bg-clip-text text-transparent">ra</span>{" "}
                <span className="text-[#0F766E]">AI</span>
              </span>
            </Link>
            <div className="hidden md:flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#0D9488]" />
              <h1 className="text-sm font-extrabold tracking-tight text-[#0F172A]">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleEnableOsAlerts}
              disabled={notifStatus === "unsupported"}
              aria-label="Toggle Live OS Alerts"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 md:px-3.5 text-xs font-bold transition shadow-sm whitespace-nowrap ${
                notifStatus === "granted"
                  ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                  : "border-[#CBD5E1]/70 bg-white text-[#0F172A] hover:border-teal-300 hover:bg-[#F8FAFC]"
              }`}
            >
              {notifStatus === "granted" ? (
                <BellRing className="h-3.5 w-3.5 text-[#059669] shrink-0" />
              ) : (
                <Bell className="h-3.5 w-3.5 text-[#0D9488] shrink-0" />
              )}
              <span className="hidden sm:inline">
                {notifStatus === "granted"
                  ? "Live OS Alerts On"
                  : notifStatus === "denied"
                  ? "OS Alerts Blocked"
                  : "Enable Live OS Alerts"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign Out"
              className="md:hidden inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-2 text-xs font-bold text-[#475569] shadow-sm hover:border-[#FECDD3] hover:bg-[#FFF1F2] hover:text-[#E11D48]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="mx-auto w-full max-w-6xl space-y-5 sm:space-y-6 px-3.5 pt-4 sm:px-6 sm:pt-6">
          <SummaryStrip stats={stats} />

          {/* Silky AnimatePresence Tab Cross-Fade + Vertical Slide */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === "link_qr" && (
                <LinkQrScannerView
                  session={session}
                  persistHistory={settings.saveScanHistory}
                  allowNetworkProbe={settings.allowExternalServerProbe}
                  onScanComplete={handleScanComplete}
                  onInspectEvent={handleInspectEvent}
                  onReplayFlash={(ev) => {
                    setFlashEvent(ev);
                    setFlashOpen(true);
                  }}
                />
              )}

              {activeTab === "receipt" && (
                <ReceiptForensicsView
                  session={session}
                  persistHistory={settings.saveScanHistory}
                  onScanComplete={handleScanComplete}
                  onInspectEvent={handleInspectEvent}
                  onReplayFlash={(ev) => {
                    setFlashEvent(ev);
                    setFlashOpen(true);
                  }}
                />
              )}

              {activeTab === "forensics" && (
                <ForensicsInspectorView
                  events={events}
                  selectedEvent={selectedEvent}
                  onSelectEvent={setSelectedEvent}
                  onDeleteEvent={handleDeleteEvent}
                />
              )}

              {activeTab === "benchmark" && (
                <BenchmarkView
                  session={session}
                  initialBenchmark={latestBenchmark}
                  onBenchmarkComplete={setLatestBenchmark}
                />
              )}

              {activeTab === "settings" && (
                <SettingsView
                  settings={settings}
                  savedEventCount={events.length}
                  onUpdateSettings={handleUpdateSettings}
                  onClearAllHistory={handleClearAllHistory}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation Dock */}
      <nav
        aria-label="Mobile sections"
        className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 gap-1 border-t border-slate-200 bg-white/95 px-1.5 py-1.5 backdrop-blur-lg md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] whitespace-nowrap transition-colors ${
                active ? "font-bold text-white" : "font-medium text-slate-500"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="ciphraMobileBeacon"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-teal-600 to-indigo-600 shadow-[0_8px_20px_-4px_rgba(13,148,136,0.45)]"
                />
              )}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-1 top-1/2 -translate-y-1/2 z-10 w-1 h-5 rounded-full bg-cyan-300 shadow-[0_0_10px_#67E8F9]"
                />
              )}
              <span className="relative z-10 flex flex-col items-center gap-0.5">
                {item.renderIcon("h-4 w-4", active)}
                <span className="whitespace-nowrap text-[10px] leading-tight">{item.mobileLabel}</span>
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
