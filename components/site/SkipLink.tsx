"use client";

import { translate } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";

export function SkipLink() {
  const lang = usePrefs((s) => s.lang);
  return (
    <a href="#main" className="skip-link">
      {translate(lang, "common.skip")}
    </a>
  );
}
