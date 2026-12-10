"use client";

import { useEffect } from "react";
import { usePrefs } from "@/lib/store/prefs";
import { useStats } from "@/lib/store/stats";

export function Hydrator() {
  const lang = usePrefs((s) => s.lang);

  useEffect(() => {
    void usePrefs.persist.rehydrate();
    void useStats.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return null;
}
