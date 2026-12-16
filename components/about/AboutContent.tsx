"use client";

import { translate } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";

export function AboutContent({ countryPath, viewBox }: { countryPath: string; viewBox: string }) {
  const lang = usePrefs((s) => s.lang);
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);

  return (
    <>
      <div className="wrap page-head">
        <span className="eyebrow">{t("nav.about")}</span>
        <h1>{t("about.title")}</h1>
        <p>{t("about.lede")}</p>
      </div>

      <div className="wrap-narrow" style={{ paddingBottom: 70 }}>
        <figure style={{ margin: "0 0 30px", maxWidth: 620 }}>
          <svg
            viewBox={viewBox}
            style={{ width: "100%", height: "auto", display: "block" }}
            role="img"
            aria-label={t("about.title")}
          >
            <path
              d={countryPath}
              fill="color-mix(in srgb, var(--cream) 55%, white)"
              stroke="var(--navy)"
              strokeWidth="1.6"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <figcaption className="small" style={{ marginTop: 8 }}>
            {t("footer.data")}
          </figcaption>
        </figure>

        <div className="prose">
          <h2>{t("about.boundariesTitle")}</h2>
          <p>{t("about.boundaries")}</p>

          <h2>{t("about.placesTitle")}</h2>
          <p>{t("about.places")}</p>

          <h2>{t("about.linesTitle")}</h2>
          <p>{t("about.lines")}</p>

          <h2>{t("about.scopeTitle")}</h2>
          <p>{t("about.scope")}</p>

          <h2>{t("about.buildTitle")}</h2>
          <p>{t("about.build")}</p>

          <h2>{t("about.licenceTitle")}</h2>
          <p>{t("about.licence")}</p>

          <h2>{t("about.fontsTitle")}</h2>
          <p>{t("about.fonts")}</p>

          <div className="data-note">{t("about.independent")}</div>
          <div className="data-note">{t("footer.data")}</div>
        </div>
      </div>
    </>
  );
}
