"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { consentVersion } from "@/lib/site-meta";

export type ConsentChoice = {
  analytics: boolean;
  marketing: boolean;
};

interface ConsentState extends ConsentChoice {
  necessary: true;
  decided: boolean;
  version: string;
  decidedAt: string | null;
  settingsOpen: boolean;
  acceptNecessary: () => void;
  saveChoices: (choice: ConsentChoice) => void;
  openSettings: () => void;
  closeSettings: () => void;
  resetConsent: () => void;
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

export const useConsent = create<ConsentState>()(
  persist(
    (set) => ({
      necessary: true,
      analytics: false,
      marketing: false,
      decided: false,
      version: consentVersion,
      decidedAt: null,
      settingsOpen: false,
      acceptNecessary: () =>
        set({
          necessary: true,
          analytics: false,
          marketing: false,
          decided: true,
          version: consentVersion,
          decidedAt: new Date().toISOString(),
          settingsOpen: false,
        }),
      saveChoices: (choice) =>
        set({
          necessary: true,
          analytics: choice.analytics,
          marketing: choice.marketing,
          decided: true,
          version: consentVersion,
          decidedAt: new Date().toISOString(),
          settingsOpen: false,
        }),
      openSettings: () => set({ settingsOpen: true }),
      closeSettings: () => set({ settingsOpen: false }),
      resetConsent: () =>
        set({
          necessary: true,
          analytics: false,
          marketing: false,
          decided: false,
          version: consentVersion,
          decidedAt: null,
          settingsOpen: false,
        }),
    }),
    {
      name: "naksa-consent",
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: (s) => ({
        necessary: s.necessary,
        analytics: s.analytics,
        marketing: s.marketing,
        decided: s.decided,
        version: s.version,
        decidedAt: s.decidedAt,
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<ConsentState>;
        // If the policy text has changed, ask again rather than reuse stale consent.
        if (saved.version !== consentVersion) {
          return { ...current, decided: false, decidedAt: null };
        }
        return { ...current, ...saved, settingsOpen: false };
      },
    }
  )
);

/**
 * Gate any future analytics or marketing script with this. Naksa currently
 * loads neither, so no category can be true in the UI.
 */
export function hasConsent(category: "analytics" | "marketing"): boolean {
  return useConsent.getState()[category] === true && useConsent.getState().decided;
}
