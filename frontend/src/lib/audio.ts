"use client";

import type { ScanEventResponse } from "./types";

/** Synthesizes a clean, subtle two-tone security chime via Web Audio API. */
export function playPreTapAlertChime(isThreat: boolean): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (isThreat) {
      // Crisp urgent double pulse (880Hz -> 660Hz)
      const tones = [
        { freq: 880, start: 0, dur: 0.11 },
        { freq: 660, start: 0.13, dur: 0.16 },
      ];
      for (const t of tones) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(t.freq, now + t.start);
        gain.gain.setValueAtTime(0.001, now + t.start);
        gain.gain.exponentialRampToValueAtTime(0.09, now + t.start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + t.start + t.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + t.start);
        osc.stop(now + t.start + t.dur + 0.02);
      }
    } else {
      // Calm single verification chime (587Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    }
  } catch {
    // AudioContext may be blocked before user gesture; fail silently
  }
}

export function isLiveOsNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export async function requestLiveOsPermission(): Promise<NotificationPermission | "unsupported"> {
  if (!isLiveOsNotificationSupported()) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  return await Notification.requestPermission();
}

export function triggerLiveOsPushNotification(
  event: ScanEventResponse,
  onInspect: (event: ScanEventResponse) => void
): void {
  if (!isLiveOsNotificationSupported()) return;
  if (Notification.permission !== "granted") return;

  const isThreat = event.verdict === "PHISHING" || event.verdict === "FORGED_RECEIPT";
  if (!isThreat) return;

  const title = `PRE-TAP INTERCEPT: ${event.classification_pill}`;
  const body = `${event.warning_tags[0] || event.decision_reason.slice(0, 110)} (Risk ${event.risk_score}/100). Click to inspect source & IP.`;

  try {
    const notif = new Notification(title, {
      body,
      tag: `pretap-intercept-${event.id}`,
      requireInteraction: false,
    });
    notif.onclick = () => {
      window.focus();
      onInspect(event);
      notif.close();
    };
  } catch {
    // Ignore environments restricting Notification constructor
  }
}
