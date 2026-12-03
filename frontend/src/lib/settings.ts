export type AppearanceTheme = "light" | "dark" | "system";

export interface CiphraSettings {
  autoClipboardScan: boolean;
  appearance: AppearanceTheme;
  strictUrlOnly: true; // Locked ON by Zero-Knowledge design
  allowExternalServerProbe: boolean;
  alertSoundAndHaptics: boolean;
  saveScanHistory: boolean;
  familyGuardMode: boolean;
}

export const DEFAULT_CIPHRA_SETTINGS: CiphraSettings = {
  autoClipboardScan: false,
  appearance: "light",
  strictUrlOnly: true,
  allowExternalServerProbe: true,
  alertSoundAndHaptics: true,
  saveScanHistory: true,
  familyGuardMode: false,
};

const SETTINGS_STORAGE_KEY = "ciphra_ai_settings_v1";

export function loadSettings(): CiphraSettings {
  if (typeof window === "undefined") {
    return DEFAULT_CIPHRA_SETTINGS;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_CIPHRA_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<CiphraSettings>;
    const appearance: AppearanceTheme =
      parsed.appearance === "dark" || parsed.appearance === "system" || parsed.appearance === "light"
        ? parsed.appearance
        : DEFAULT_CIPHRA_SETTINGS.appearance;

    return {
      autoClipboardScan: Boolean(parsed.autoClipboardScan),
      appearance,
      strictUrlOnly: true,
      allowExternalServerProbe:
        typeof parsed.allowExternalServerProbe === "boolean"
          ? parsed.allowExternalServerProbe
          : DEFAULT_CIPHRA_SETTINGS.allowExternalServerProbe,
      alertSoundAndHaptics:
        typeof parsed.alertSoundAndHaptics === "boolean"
          ? parsed.alertSoundAndHaptics
          : DEFAULT_CIPHRA_SETTINGS.alertSoundAndHaptics,
      saveScanHistory:
        typeof parsed.saveScanHistory === "boolean"
          ? parsed.saveScanHistory
          : DEFAULT_CIPHRA_SETTINGS.saveScanHistory,
      familyGuardMode: Boolean(parsed.familyGuardMode),
    };
  } catch {
    return DEFAULT_CIPHRA_SETTINGS;
  }
}

export function saveSettings(next: CiphraSettings): CiphraSettings {
  const normalized: CiphraSettings = {
    ...next,
    strictUrlOnly: true,
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota errors
    }
  }
  applyAppearanceTheme(normalized.appearance);
  return normalized;
}

export function applyAppearanceTheme(appearance: AppearanceTheme): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const root = document.documentElement;
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  const isDark = appearance === "dark" || (appearance === "system" && prefersDark);
  if (isDark) {
    root.classList.add("dark");
    root.style.colorScheme = "dark";
  } else {
    root.classList.remove("dark");
    root.style.colorScheme = "light";
  }
}

/**
 * Strict URL-Only Extraction:
 * Extracts only the first HTTP(S) URL or upi:// payment intent from shared text or clipboard text,
 * discarding surrounding private chat messages.
 */
export function extractUrlFromSharedText(rawText: string): string | null {
  if (!rawText) return null;
  const upiMatch = rawText.match(/upi:\/\/pay\?[^\s<>"']+/i);
  if (upiMatch) {
    return upiMatch[0].trim();
  }
  const urlMatch = rawText.match(/https?:\/\/[^\s<>"']+/i);
  if (urlMatch) {
    return urlMatch[0].replace(/[),.;!?]+$/, "").trim();
  }
  const bareDomain = rawText.match(
    /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:in|com|org|net|edu|gov|bank|co|io|ai|ly|me|xyz|top|click|site|online|shop)(?:\/[^\s<>"']*)?/i
  );
  if (bareDomain) {
    return bareDomain[0].replace(/[),.;!?]+$/, "").trim();
  }
  return null;
}
