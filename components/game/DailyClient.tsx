"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { translate, type MsgKey } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";
import { Game } from "./Game";

export function DailyClient({ dateKey }: { dateKey: string }) {
  const lang = usePrefs((s) => s.lang);
  const t = (key: MsgKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
  const [started, setStarted] = useState(false);

  const pretty = new Date(`${dateKey}T12:00:00`).toLocaleDateString(lang === "ne" ? "ne-NP" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (started) {
    return (
      <Game
        config={{ layer: "districts", format: "find", difficulty: "medium", length: 10 }}
        daily
        dailyDate={dateKey}
      />
    );
  }

  return (
    <>
      <div className="wrap page-head">
        <span className="eyebrow">{t("hero.eyebrow")}</span>
        <h1>{t("daily.title")}</h1>
        <p>{t("daily.lede")}</p>
      </div>

      <div className="wrap" style={{ paddingBottom: 70 }}>
        <div className="daily-card">
          <div>
            <div className="daily-date">{pretty}</div>
            <p>{t("daily.mix")}</p>
          </div>
          <div className="daily-actions">
            <button type="button" className="btn btn-primary" onClick={() => setStarted(true)}>
              {t("daily.play")} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
