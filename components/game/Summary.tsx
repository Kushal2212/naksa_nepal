"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Image as ImageIcon, RotateCcw, Share2, X } from "lucide-react";
import type { Difficulty, Format, GeoData, Lang, Layer } from "@/lib/geo/types";
import { featureLabel } from "@/lib/game/questions";
import { fmtNum, translate, type MsgKey } from "@/lib/i18n";

export interface RoundResult {
  layer: Layer;
  answerId: string;
  correct: boolean;
  points: number;
  attempts: number;
  guessId?: string;
  guessText?: string;
  distanceKm?: number;
  timeUp?: boolean;
}

export interface SummaryProps {
  geo: GeoData;
  results: RoundResult[];
  score: number;
  layer: Layer;
  format: Format;
  difficulty: Difficulty;
  lang: Lang;
  daily: boolean;
  onNewRound: () => void;
  onPlayMisses: () => void;
}

export function Summary({
  geo,
  results,
  score,
  layer,
  format,
  difficulty,
  lang,
  daily,
  onNewRound,
  onPlayMisses,
}: SummaryProps) {
  const t = (key: MsgKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
  const [copied, setCopied] = useState(false);

  const total = results.length;
  const correct = results.filter((r) => r.correct).length;
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  const misses = [...new Set(results.filter((r) => !r.correct).map((r) => r.answerId))];

  const modeLabel = daily
    ? t("summary.daily")
    : `${t(`layer.${layer}` as MsgKey)} · ${t(`format.${format}` as MsgKey)} · ${t(`diff.${difficulty}` as MsgKey)}`;

  const share = async () => {
    const text = `${correct} / ${total} · ${score} ${t("common.points")} — ${modeLabel}`;
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "Naksa", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* sharing dismissed or unavailable */
    }
  };

  const changeModeHref = `/play?layer=${layer}&format=${format}&difficulty=${difficulty}`;
  const shareCardHref = `/api/og?score=${score}&total=${total}&mode=${layer}${daily ? "&daily=1" : ""}`;

  return (
    <div className="summary-wrap wrap-narrow">
      <div className="summary-card">
        <div className="summary-top">
          <div>
            <div className="eyebrow">{t("summary.title")}</div>
            <div className="summary-score">
              {fmtNum(score, lang)}
              <small>{t("common.points")}</small>
            </div>
          </div>
          <div className="summary-meta">
            <strong>{accuracy}%</strong>
            {t("summary.accuracy")}
            <br />
            {t("summary.correctOf", { correct, total })}
            <br />
            {modeLabel}
          </div>
        </div>

        <div className="summary-rows" aria-label={t("summary.list")}>
          {results.map((result, i) => {
            const label = featureLabel(geo, result.layer, result.answerId, lang);
            const sub =
              result.distanceKm !== undefined
                ? t("summary.distance", { km: Math.round(result.distanceKm) })
                : result.timeUp
                  ? t("summary.timeUp")
                  : result.attempts > 1
                    ? t("summary.attempt", { n: result.attempts })
                    : t(`layer.${result.layer}` as MsgKey);
            return (
              <div className="summary-row" key={`${result.answerId}-${i}`}>
                <span className={`mark ${result.correct ? "ok" : "no"}`} aria-hidden="true">
                  {result.correct ? <Check size={14} /> : <X size={14} />}
                </span>
                <div>
                  <span className="ans">{label}</span>
                  <span className="sub"> {sub}</span>
                </div>
                <span className="pts">{result.points > 0 ? `+${fmtNum(result.points, lang)}` : "—"}</span>
              </div>
            );
          })}
        </div>

        <p className="summary-note">
          {correct === total ? t("summary.perfect") : t("summary.keepGoing")}
        </p>

        <div className="summary-actions">
          <button type="button" className="btn btn-primary" onClick={onNewRound}>
            <RotateCcw size={16} /> {t("summary.newRound")}
          </button>
          {misses.length > 0 && !daily ? (
            <button type="button" className="btn btn-orange-outline" onClick={onPlayMisses}>
              {t("summary.playMisses")} <ArrowRight size={16} />
            </button>
          ) : null}
          <button type="button" className="btn btn-ghost" onClick={share}>
            <Share2 size={16} /> {copied ? t("summary.copied") : t("summary.share")}
          </button>
          <a
            href={shareCardHref}
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
            download={`naksa-${score}-${total}.png`}
          >
            <ImageIcon size={16} /> {t("summary.image")}
          </a>
          <Link href={changeModeHref} className="btn btn-plain">
            {t("summary.changeMode")}
          </Link>
        </div>
      </div>
    </div>
  );
}
