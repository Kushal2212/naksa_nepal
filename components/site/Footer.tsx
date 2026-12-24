"use client";

import Link from "next/link";
import { useConsent } from "@/lib/store/consent";
import { usePrefs } from "@/lib/store/prefs";
import { translate } from "@/lib/i18n";

export function Footer() {
  const lang = usePrefs((s) => s.lang);
  const openSettings = useConsent((s) => s.openSettings);
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">नक्सा · Naksa</div>
            <p className="footer-note">{t("footer.note")} {t("brand.tagline")}.</p>
          </div>
          <div className="footer-col">
            <h4>{t("nav.play")}</h4>
            <Link href="/play">{t("layer.provinces")}</Link>
            <Link href="/play?layer=districts">{t("layer.districts")}</Link>
            <Link href="/play?layer=local">{t("layer.local")}</Link>
            <Link href="/play?layer=hqs">{t("layer.hqs")}</Link>
            <Link href="/play?layer=capitals">{t("layer.capitals")}</Link>
            <Link href="/play?layer=rivers">{t("layer.rivers")}</Link>
            <Link href="/play?layer=highways">{t("layer.highways")}</Link>
          </div>
          <div className="footer-col">
            <h4>{t("nav.about")}</h4>
            <Link href="/about">{t("about.boundariesTitle")}</Link>
            <Link href="/about">{t("about.placesTitle")}</Link>
            <Link href="/explore">{t("explore.title")}</Link>
            <Link href="/stats">{t("stats.title")}</Link>
          </div>
          <div className="footer-col">
            <h4>{t("footer.legal")}</h4>
            <Link href="/privacy">{t("legal.privacy")}</Link>
            <Link href="/terms">{t("legal.terms")}</Link>
            <Link href="/cookies">{t("legal.cookies")}</Link>
            <Link href="/refunds">{t("legal.refunds")}</Link>
            <button type="button" className="footer-link-button" onClick={openSettings}>
              {t("legal.settings")}
            </button>
          </div>
        </div>
        <p className="footer-disclaimer">{t("footer.independent")}</p>
        <div className="footer-bottom">
          <span>{t("footer.data")}</span>
          <span>
            {t("footer.copyright")}{" "}
            <a
              href="https://kushal-dahal.com.np"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-credit-link"
            >
              {t("footer.credit")}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
