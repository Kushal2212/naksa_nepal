"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import type { GeoData } from "@/lib/geo/types";
import { loadGeo } from "@/lib/geo/load";
import { featureLabel } from "@/lib/game/questions";
import { translate } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";
import { NepalMap } from "@/components/map/NepalMap";

const TARGET = "hq-kaski";

export function HeroMap() {
  const lang = usePrefs((s) => s.lang);
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);

  const [geo, setGeo] = useState<GeoData | null>(null);
  const [failed, setFailed] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadGeo()
      .then((g) => {
        if (!cancelled) setGeo(g);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!geo || failed) {
    return (
      <div className="map-frame">
        <div className="skeleton-map" aria-hidden="true" />
        <p className="small" style={{ padding: 14 }}>
          {failed ? t("common.error") : t("common.loading")}
        </p>
      </div>
    );
  }

  const pick = (id: string) => {
    if (answered) return;
    setAnswered(true);
    if (id === TARGET) {
      setCorrect(true);
    } else {
      setWrongId(id);
    }
  };

  return (
    <div className="hero-map-stack">
      <div className="hero-question" aria-live="polite">
        <div className="hero-question-copy">
          <span className="eyebrow">{t("hero.find")}</span>
          <h2>{featureLabel(geo, "hqs", TARGET, lang)}</h2>
          {!answered ? <p className="hint">{t("hero.hint")}</p> : null}
        </div>

        {answered ? (
          <div className="hero-question-result">
            <div className="hero-feedback" data-kind={correct ? "correct" : "wrong"}>
              <span className="feedback-icon" aria-hidden="true">
                {correct ? <Check size={15} /> : <X size={15} />}
              </span>
              <span>{correct ? t("hero.answeredCorrect") : t("hero.answeredWrong")}</span>
            </div>
            <Link href="/play" className="btn btn-primary btn-sm">
              {t("hero.next")} <ArrowRight size={15} />
            </Link>
          </div>
        ) : null}
      </div>

      <div className="map-frame">
        <NepalMap
          geo={geo}
          layer="hqs"
          lang={lang}
          labels={answered ? "none" : "provinces"}
          tinted
          showInset
          showPlaces
          showTooltips={answered}
          interactive={!answered}
          onPick={pick}
          correct={answered ? TARGET : null}
          wrong={wrongId}
          dimOthers={answered}
          ariaLabel={t("hero.find")}
          className="hero-stage"
        >
          <div className="map-toolbar">
            <span className="map-kicker">
              <span className="dot" /> {t("layer.hqs")} · 77
            </span>
          </div>
        </NepalMap>
      </div>
    </div>
  );
}
