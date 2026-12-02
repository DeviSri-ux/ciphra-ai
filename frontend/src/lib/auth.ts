"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { PreTapUserSession } from "./types";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const LEGACY_DEMO_LOCAL_KEY = "pretap_demo_user_session";
const DEMO_TAB_SESSION_KEY = "pretap_demo_tab_session";

let _supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return null;
  }
  if (!_supabaseClient) {
    _supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return _supabaseClient;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function setDemoCookieClient(): void {
  if (typeof document === "undefined") return;
  document.cookie = "pretap_demo_session=active; path=/; SameSite=Lax";
}

export function clearDemoCookieClient(): void {
  if (typeof document === "undefined") return;
  document.cookie = "pretap_demo_session=; path=/; max-age=0; SameSite=Lax";
}

export function clearStaleDemoArtifacts(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(LEGACY_DEMO_LOCAL_KEY);
  }
  clearDemoCookieClient();
}

export async function getActiveSession(): Promise<PreTapUserSession | null> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data } = await sb.auth.getSession();
    if (data.session?.user) {
      return {
        userId: data.session.user.id,
        email: data.session.user.email || "authenticated@user",
        mode: "supabase",
        accessToken: data.session.access_token,
      };
    }
  }

  if (typeof window !== "undefined") {
    // Always purge any legacy persistent localStorage demo marker
    window.localStorage.removeItem(LEGACY_DEMO_LOCAL_KEY);

    const raw = window.sessionStorage.getItem(DEMO_TAB_SESSION_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as PreTapUserSession;
        if (parsed?.userId) {
          setDemoCookieClient();
          return parsed;
        }
      } catch {
        window.sessionStorage.removeItem(DEMO_TAB_SESSION_KEY);
      }
    }
    // No active explicit demo login in this session -> clear any leftover cookie
    clearDemoCookieClient();
  }

  return null;
}

export function persistDemoSession(): PreTapUserSession {
  const session: PreTapUserSession = {
    userId: "demo-admin-pretap",
    email: "admin@ciphra.ai",
    mode: "demo",
  };
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(LEGACY_DEMO_LOCAL_KEY);
    window.sessionStorage.setItem(DEMO_TAB_SESSION_KEY, JSON.stringify(session));
  }
  setDemoCookieClient();
  return session;
}

export async function signOutSession(): Promise<void> {
  const sb = getSupabaseClient();
  if (sb) {
    await sb.auth.signOut();
  }
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(LEGACY_DEMO_LOCAL_KEY);
    window.sessionStorage.removeItem(DEMO_TAB_SESSION_KEY);
  }
  clearDemoCookieClient();
}
