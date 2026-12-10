"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Lang } from "@/lib/geo/types";

interface PrefsState {
  lang: Lang;
  labels: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  setLabels: (on: boolean) => void;
}

const safeStorage = {
  getItem: (name: string) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      /* private browsing */
    }
  },
  removeItem: (name: string) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* private browsing */
    }
  },
};

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      lang: "en",
      labels: true,
      setLang: (lang) => set({ lang }),
      toggleLang: () => set((s) => ({ lang: s.lang === "en" ? "ne" : "en" })),
      setLabels: (labels) => set({ labels }),
    }),
    {
      name: "naksa-prefs",
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: (s) => ({ lang: s.lang, labels: s.labels }),
    }
  )
);
