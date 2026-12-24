"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fmtNum, translate } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";
import { HeroMap } from "./HeroMap";

const TINTS = ["#e9eef1", "#f6ead9", "#e8ecf2", "#f3eee3", "#f7e8dc", "#e6e9f0", "#f2ead8"];

export interface LandingProps {
  countryPath: string;
  viewBox: string;
  provinces: { id: string; path: string }[];
  capitals: [number, number][];
  hqs: [number, number][];
}

export function Landing({ countryPath, viewBox, provinces, capitals, hqs }: LandingProps) {
  const lang = usePrefs((s) => s.lang);
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);
  const n = (value: number) => fmtNum(value, lang);

  return (
    <>
      <div className="wrap hero">
        <div className="hero-copy intro-rise">
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1 className="display">{t("hero.title")}</h1>
          <p className="lede">{t("hero.lede")}</p>

          <div className="hero-actions">
            <Link href="/play/districts/find?difficulty=easy&length=10" className="btn btn-primary">
              {t("hero.start")} <ArrowRight size={17} />
            </Link>
            <Link href="/explore" className="btn btn-ghost">
              {t("hero.explore")}
            </Link>
          </div>

          <div className="hero-facts">
            <div className="hero-fact">
              <strong>{n(7)}</strong>
              <span>{t("hero.factProvinces")}</span>
            </div>
            <div className="hero-fact">
              <strong>{n(77)}</strong>
              <span>{t("hero.factDistricts")}</span>
            </div>
            <div className="hero-fact">
              <strong>{n(753)}</strong>
              <span>{t("hero.factLocalLevels")}</span>
            </div>
            <div className="hero-fact">
              <strong>{n(84)}</strong>
              <span>{t("hero.factPlaces")}</span>
            </div>
          </div>
        </div>

        <div className="intro-rise-2">
          <HeroMap />
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2 className="display">{t("home.tilesTitle")}</h2>
            <p>{t("home.tilesLede")}</p>
          </div>

          <div className="tiles">
            <Link href="/play?layer=provinces" className="tile">
              <MiniMap countryPath={countryPath} viewBox={viewBox} provinces={provinces} variant="provinces" />
              <h3 className="display">{t("layer.provinces")}</h3>
              <p>{t("layer.provinces.desc")}</p>
              <span className="tile-link">
                {t("hero.start")} <ArrowRight size={14} />
              </span>
            </Link>

            <Link href="/play?layer=districts" className="tile tile-districts">
              <MiniMap countryPath={countryPath} viewBox={viewBox} provinces={provinces} variant="districts" />
              <h3 className="display">{t("layer.districts")}</h3>
              <p>{t("layer.districts.desc")}</p>
              <span className="tile-link">
                {t("hero.start")} <ArrowRight size={14} />
              </span>
            </Link>

            <Link href="/play?layer=hqs" className="tile">
              <MiniMap countryPath={countryPath} viewBox={viewBox} provinces={provinces} hqs={hqs} variant="hqs" />
              <h3 className="display">{t("layer.hqs")}</h3>
              <p>{t("layer.hqs.desc")}</p>
              <span className="tile-link">
                {t("hero.start")} <ArrowRight size={14} />
              </span>
            </Link>

            <Link href="/play?layer=capitals" className="tile tile-capitals">
              <MiniMap
                countryPath={countryPath}
                viewBox={viewBox}
                provinces={provinces}
                capitals={capitals}
                variant="capitals"
              />
              <h3 className="display">{t("layer.capitals")}</h3>
              <p>{t("layer.capitals.desc")}</p>
              <span className="tile-link">
                {t("hero.start")} <ArrowRight size={14} />
              </span>
            </Link>

            <Link href="/play?layer=local" className="tile tile-local">
              <MiniMap countryPath={countryPath} viewBox={viewBox} provinces={provinces} variant="local" />
              <h3 className="display">{t("layer.local")}</h3>
              <p>{t("layer.local.desc")}</p>
              <span className="tile-link">
                {t("hero.start")} <ArrowRight size={14} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="scoring">
        <div className="wrap">
          <span className="eyebrow">{t("nav.play")}</span>
          <h2>{t("scoring.title")}</h2>
          <p className="scoring-lede">{t("scoring.lede")}</p>

          <div className="score-grid">
            <div className="score-item">
              <h3>{t("scoring.findTitle")}</h3>
              <p>
                <code>100 → 60 → 30</code>
              </p>
              <p>{t("scoring.find")}</p>
            </div>
            <div className="score-item">
              <h3>{t("scoring.pinTitle")}</h3>
              <p>
                <code>1000 · e^(−d/120)</code>
              </p>
              <p>{t("scoring.pin")}</p>
            </div>
            <div className="score-item">
              <h3>{t("scoring.streakTitle")}</h3>
              <p>
                <code>+20 +25</code>
              </p>
              <p>{t("scoring.streak")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap-narrow prose">
          <span className="eyebrow">{t("about.boundariesTitle")}</span>
          <h2 style={{ marginTop: 12 }}>{t("home.dataTitle")}</h2>
          <p>{t("home.data")}</p>
          <div className="data-note">{t("about.licence")}</div>
          <p style={{ marginTop: 18 }}>
            <Link href="/about" className="btn btn-ghost btn-sm">
              {t("home.dataCta")} <ArrowRight size={14} />
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}

function MiniMap({
  countryPath,
  viewBox,
  provinces,
  capitals = [],
  hqs = [],
  variant,
}: {
  countryPath: string;
  viewBox: string;
  provinces: { id: string; path: string }[];
  capitals?: [number, number][];
  hqs?: [number, number][];
  variant: "provinces" | "districts" | "local" | "hqs" | "capitals";
}) {
  return (
    <svg className="tile-art" viewBox={viewBox} aria-hidden="true" fill="none">
      <path
        d={countryPath}
        fill={variant === "provinces" ? "var(--paper)" : "color-mix(in srgb, var(--cream) 60%, white)"}
        stroke="var(--navy)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {variant === "provinces"
        ? provinces.map((p, i) => (
            <path
              key={p.id}
              d={p.path}
              fill={TINTS[i % TINTS.length]}
              stroke="var(--navy)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))
        : null}
      {variant === "local"
        ? provinces.map((p, i) => (
            <path
              key={p.id}
              d={p.path}
              fill={TINTS[i % TINTS.length]}
              fillOpacity="0.55"
              stroke="var(--navy)"
              strokeWidth="0.8"
              vectorEffect="non-scaling-stroke"
            />
          ))
        : null}
      {variant === "districts"
        ? provinces.map((p) => (
            <path
              key={p.id}
              d={p.path}
              fill="none"
              stroke="var(--navy)"
              strokeWidth="0.9"
              strokeOpacity="0.55"
              vectorEffect="non-scaling-stroke"
            />
          ))
        : null}
      {variant === "hqs"
        ? hqs.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 7 === 0 ? 5 : 2.6} fill="var(--orange)" stroke="var(--navy)" strokeWidth="1.1" />
          ))
        : null}
      {variant === "capitals"
        ? capitals.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="9" fill="none" stroke="var(--navy)" strokeWidth="1.4" />
              <circle cx={x} cy={y} r="4.5" fill="var(--orange)" stroke="var(--navy)" strokeWidth="1.2" />
            </g>
          ))
        : null}
    </svg>
  );
}
