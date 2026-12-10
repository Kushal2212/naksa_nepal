"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { FeatureStat, StatsMap } from "@/lib/game/questions";

interface StatsState {
  stats: StatsMap;
  history: { date: string; layer: string; correct: number; total: number; score: number }[];
  record: (key: string, correct: boolean) => void;
  recordRound: (entry: { date: string; layer: string; correct: number; total: number; score: number }) => void;
  reset: () => void;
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

export const useStats = create<StatsState>()(
  persist(
    (set) => ({
      stats: {},
      history: [],
      record: (key, correct) =>
        set((s) => {
          const prev: FeatureStat = s.stats[key] ?? { seen: 0, correct: 0, lastSeen: 0 };
          return {
            stats: {
              ...s.stats,
              [key]: {
                seen: prev.seen + 1,
                correct: prev.correct + (correct ? 1 : 0),
                lastSeen: Date.now(),
              },
            },
          };
        }),
      recordRound: (entry) =>
        set((s) => ({ history: [entry, ...s.history].slice(0, 40) })),
      reset: () => set({ stats: {}, history: [] }),
    }),
    {
      name: "naksa-stats",
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: (s) => ({ stats: s.stats, history: s.history }),
    }
  )
);
