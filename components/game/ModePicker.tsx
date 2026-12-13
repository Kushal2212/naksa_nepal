"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Difficulty, Format, Layer } from "@/lib/geo/types";
import {
  DIFFICULTIES,
  LAYERS,
  formatsFor,
  isDifficulty,
  isFormat,
  isLayer,
  lengthsFor,
} from "@/lib/game/modes";
import { translate, type MsgKey } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";

export interface ModePickerProps {
  initialLayer?: string;
  initialFormat?: string;
  initialDifficulty?: string;
  initialLength?: string;
  initialWeak?: boolean;
}

export function ModePicker({
  initialLayer,
  initialFormat,
  initialDifficulty,
  initialLength,
  initialWeak,
}: ModePickerProps) {
  const lang = usePrefs((s) => s.lang);
  const t = (key: MsgKey, vars?: Record<string, string | number>) => translate(lang, key, vars);

  const [layer, setLayer] = useState<Layer>(isLayer(initialLayer) ? initialLayer : "districts");
  const [format, setFormat] = useState<Format>(
    isFormat(initialFormat) && formatsFor(isLayer(initialLayer) ? initialLayer : "districts").includes(initialFormat)
      ? initialFormat
      : "find"
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    isDifficulty(initialDifficulty) ? initialDifficulty : "easy"
  );
  const [length, setLength] = useState<number>(() => {
    const parsed = Number(initialLength);
    const options = lengthsFor(isLayer(initialLayer) ? initialLayer : "districts");
    return options.includes(parsed) ? parsed : options.includes(10) ? 10 : options[options.length - 1];
  });
  const [weak, setWeak] = useState(!!initialWeak);

  const chooseLayer = (next: Layer) => {
    setLayer(next);
    const allowed = formatsFor(next);
    if (!allowed.includes(format)) setFormat(allowed[0]);
    const options = lengthsFor(next);
    if (!options.includes(length)) {
      const nextLength = options.find((n) => n >= length) ?? options[options.length - 1];
      setLength(nextLength);
    }
  };

  const lengthOptions = lengthsFor(layer);

  const startHref = `/play/${layer}/${format}?difficulty=${difficulty}&length=${length}${weak ? "&weak=1" : ""}`;

  return (
    <>
      <div className="wrap page-head">
        <span className="eyebrow">{t("nav.play")}</span>
        <h1>{t("play.title")}</h1>
        <p>{t("play.lede")}</p>
      </div>

      <div className="wrap picker">
        <div>
          <section className="picker-group">
            <h2>{t("play.layer")}</h2>
            <div className="choice-grid">
              {LAYERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="choice"
                  aria-pressed={layer === item}
                  onClick={() => chooseLayer(item)}
                >
                  <strong>{t(`layer.${item}` as MsgKey)}</strong>
                  <span>{t(`layer.${item}.desc` as MsgKey)}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="picker-group">
            <h2>{t("play.format")}</h2>
            <div className="choice-grid">
              {formatsFor(layer).map((item) => (
                <button
                  key={item}
                  type="button"
                  className="choice"
                  aria-pressed={format === item}
                  onClick={() => setFormat(item)}
                >
                  <strong>{t(`format.${item}` as MsgKey)}</strong>
                  <span>
                    {t(
                      (item === "find" || item === "name") && (layer === "rivers" || layer === "highways")
                        ? (`format.${item}.desc.line` as MsgKey)
                        : (`format.${item}.desc` as MsgKey)
                    )}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="picker-group">
            <h2>{t("play.difficulty")}</h2>
            <div className="choice-grid">
              {DIFFICULTIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="choice"
                  aria-pressed={difficulty === item}
                  onClick={() => setDifficulty(item)}
                >
                  <strong>{t(`diff.${item}` as MsgKey)}</strong>
                  <span>{t(`diff.${item}.desc` as MsgKey)}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="picker-group">
            <h2>{t("play.length")}</h2>
            <div className="segmented" role="group" aria-label={t("play.length")}>
              {lengthOptions.map((n) => (
                <button key={n} type="button" aria-pressed={length === n} onClick={() => setLength(n)}>
                  {n}
                </button>
              ))}
            </div>
          </section>

          <section className="picker-group">
            <h2>{t("play.weak")}</h2>
            <button
              type="button"
              className="choice"
              data-accent="true"
              aria-pressed={weak}
              onClick={() => setWeak((v) => !v)}
              style={{ maxWidth: 420 }}
            >
              <strong>{t("play.weak")}</strong>
              <span>{t("play.weakDesc")}</span>
            </button>
          </section>
        </div>

        <aside className="round-summary">
          <h2>{t("play.selected")}</h2>
          <dl>
            <div className="row">
              <dt>{t("play.layer")}</dt>
              <dd>{t(`layer.${layer}` as MsgKey)}</dd>
            </div>
            <div className="row">
              <dt>{t("play.format")}</dt>
              <dd>{t(`format.${format}` as MsgKey)}</dd>
            </div>
            <div className="row">
              <dt>{t("play.difficulty")}</dt>
              <dd>{t(`diff.${difficulty}` as MsgKey)}</dd>
            </div>
            <div className="row">
              <dt>{t("play.length")}</dt>
              <dd>{t("length.n", { n: length })}</dd>
            </div>
            {weak ? (
              <div className="row">
                <dt>{t("play.weak")}</dt>
                <dd>✓</dd>
              </div>
            ) : null}
          </dl>
          <Link href={startHref} className="btn btn-primary">
            {t("play.start", { n: length })} <ArrowRight size={16} />
          </Link>
        </aside>
      </div>
    </>
  );
}
