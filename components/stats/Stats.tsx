"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import type { GeoData, Layer } from "@/lib/geo/types";
import { loadGeo } from "@/lib/geo/load";
import { featureLabel } from "@/lib/game/questions";
import { LAYERS } from "@/lib/game/modes";
import { fmtNum, translate, type MsgKey } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";
import { useStats } from "@/lib/store/stats";

export function Stats() {
  const lang = usePrefs((s) => s.lang);
  const t = (key: MsgKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
  const stats = useStats((s) => s.stats);
  const history = useStats((s) => s.history);
  const reset = useStats((s) => s.reset);

  const [geo, setGeo] = useState<GeoData | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadGeo()
      .then((g) => {
        if (!cancelled) setGeo(g);
      })
      .catch(() => {
        /* stats still work without labels */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const entries = useMemo(() => Object.entries(stats), [stats]);
  const answered = entries.reduce((sum, [, value]) => sum + value.seen, 0);
  const correct = entries.reduce((sum, [, value]) => sum + value.correct, 0);
  const accuracy = answered ? Math.round((correct / answered) * 100) : 0;

  const byLayer = LAYERS.map((layer) => {
    const rows = entries.filter(([key]) => key.startsWith(`${layer}:`));
    const seen = rows.reduce((sum, [, value]) => sum + value.seen, 0);
    const ok = rows.reduce((sum, [, value]) => sum + value.correct, 0);
    return { layer, seen, correct: ok, accuracy: seen ? Math.round((ok / seen) * 100) : 0 };
  });

  const weak = entries
    .map(([key, value]) => ({ key, ...value, misses: value.seen - value.correct }))
    .filter((item) => item.misses > 0)
    .sort((a, b) => b.misses - a.misses || b.seen - a.seen)
    .slice(0, 8);

  const labelFor = (key: string) => {
    if (!geo) return key;
    const [layer, id] = key.split(":");
    return featureLabel(geo, layer as Layer, id, lang);
  };

  const confirmReset = () => {
    if (typeof window !== "undefined" && window.confirm(t("stats.resetConfirm"))) reset();
  };

  return (
    <>
      <div className="wrap page-head">
        <span className="eyebrow">{t("nav.stats")}</span>
        <h1>{t("stats.title")}</h1>
        <p>{t("stats.lede")}</p>
      </div>

      <div className="wrap" style={{ paddingBottom: 70 }}>
        {answered === 0 ? (
          <div className="empty-state">
            <p>{t("stats.empty")}</p>
            <Link href="/play" className="btn btn-primary">
              {t("stats.emptyCta")} <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <span>{t("stats.accuracy")}</span>
                <strong>{accuracy}%</strong>
                <em>{t("stats.correctOf", { correct: fmtNum(correct, lang), total: fmtNum(answered, lang) })}</em>
              </div>
              <div className="stat-card">
                <span>{t("stats.answered")}</span>
                <strong>{fmtNum(answered, lang)}</strong>
                <em>{t("stats.correct")}: {fmtNum(correct, lang)}</em>
              </div>
              <div className="stat-card">
                <span>{t("stats.rounds")}</span>
                <strong>{fmtNum(history.length, lang)}</strong>
                <em>{t("stats.feature")}: {fmtNum(entries.length, lang)}</em>
              </div>
              <div className="stat-card">
                <span>{t("stats.weak")}</span>
                <strong>{fmtNum(weak.length, lang)}</strong>
                <em>{t("play.weakDesc")}</em>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>{t("stats.byLayer")}</h2>
              </div>
              <div className="bar-list">
                {byLayer.map((row) => (
                  <div className="bar-row" key={row.layer}>
                    <span>{t(`layer.${row.layer}` as MsgKey)}</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${row.accuracy}%` }} />
                    </div>
                    <span className="pct">{row.seen ? `${row.accuracy}%` : "—"}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>{t("stats.weak")}</h2>
                <Link href="/play?weak=1" className="btn btn-orange-outline btn-sm">
                  {t("stats.practise")} <ArrowRight size={14} />
                </Link>
              </div>
              {weak.length ? (
                <div className="weak-list">
                  {weak.map((item) => (
                    <div className="weak-item" key={item.key}>
                      <span style={{ color: "var(--navy)", fontWeight: 500 }}>{labelFor(item.key)}</span>
                      <span>
                        {fmtNum(item.misses, lang)} / {fmtNum(item.seen, lang)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="small">{t("stats.noWeak")}</p>
              )}
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>{t("stats.history")}</h2>
                <button type="button" className="btn btn-ghost btn-sm" onClick={confirmReset}>
                  <RotateCcw size={14} /> {t("stats.reset")}
                </button>
              </div>
              {history.length ? (
                <div className="weak-list">
                  {history.slice(0, 12).map((round, i) => (
                    <div className="weak-item" key={`${round.date}-${i}`}>
                      <span style={{ color: "var(--navy)" }}>
                        {round.layer === "daily"
                          ? t("summary.daily")
                          : t(`layer.${round.layer as Layer}` as MsgKey)}
                        <span className="small"> · {new Date(round.date).toLocaleDateString(lang === "ne" ? "ne-NP" : "en-GB")}</span>
                      </span>
                      <span>
                        {fmtNum(round.correct, lang)} / {fmtNum(round.total, lang)} · {fmtNum(round.score, lang)}{" "}
                        {t("common.points")}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="small">{t("stats.empty")}</p>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
