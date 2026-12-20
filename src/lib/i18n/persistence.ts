"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { SiteLang } from "./translations";

const STORAGE_KEY = "anhcheunh_lang";
const COOKIE_NAME = "anhcheunh_lang";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
const LANG_EVENT = "anhcheunh:lang-change";

function parseLang(raw: string | null | undefined): SiteLang | null {
  if (raw === "kh" || raw === "en") return raw;
  return null;
}

export function readSavedLang(): SiteLang {
  if (typeof window === "undefined") return "kh";

  try {
    const stored = parseLang(window.localStorage.getItem(STORAGE_KEY));
    if (stored) return stored;
  } catch {
    // Ignore storage errors (private mode / blocked storage)
  }

  try {
    const match = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith(`${COOKIE_NAME}=`));
    const value = match?.split("=")[1];
    const fromCookie = parseLang(value);
    if (fromCookie) return fromCookie;
  } catch {
    // Ignore cookie errors
  }

  return "kh";
}

export function saveLang(lang: SiteLang): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }

  try {
    document.cookie = `${COOKIE_NAME}=${lang}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }

  try {
    document.documentElement.lang = lang === "kh" ? "km" : "en";
  } catch {
    // Ignore DOM errors
  }

  try {
    window.dispatchEvent(new Event(LANG_EVENT));
  } catch {
    // Ignore event dispatch errors
  }
}

function subscribeLang(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(LANG_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(LANG_EVENT, handler);
  };
}

/**
 * Hydration-safe persisted language hook using useSyncExternalStore.
 * Server snapshot always renders "kh"; client immediately syncs with localStorage/cookie.
 */
export function usePersistedLang(): [SiteLang, (next?: SiteLang) => void] {
  const lang = useSyncExternalStore<SiteLang>(
    subscribeLang,
    readSavedLang,
    () => "kh"
  );

  const toggleOrSetLang = useCallback((next?: SiteLang) => {
    const resolved: SiteLang =
      next === "kh" || next === "en"
        ? next
        : readSavedLang() === "kh"
        ? "en"
        : "kh";
    saveLang(resolved);
  }, []);

  return [lang, toggleOrSetLang];
}
