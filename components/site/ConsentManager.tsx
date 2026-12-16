"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { translate } from "@/lib/i18n";
import { useConsent } from "@/lib/store/consent";
import { usePrefs } from "@/lib/store/prefs";

type MsgKey = Parameters<typeof translate>[1];

export function ConsentManager() {
  const lang = usePrefs((s) => s.lang);
  const t = (key: MsgKey) => translate(lang, key);

  const decided = useConsent((s) => s.decided);
  const settingsOpen = useConsent((s) => s.settingsOpen);
  const acceptNecessary = useConsent((s) => s.acceptNecessary);
  const saveChoices = useConsent((s) => s.saveChoices);
  const openSettings = useConsent((s) => s.openSettings);
  const closeSettings = useConsent((s) => s.closeSettings);

  const [ready, setReady] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;
    void useConsent.persist.rehydrate().then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !ready) return;
    if (settingsOpen && !dialog.open) dialog.showModal();
    if (!settingsOpen && dialog.open) dialog.close();
  }, [settingsOpen, ready]);

  if (!ready) return null;

  const showBanner = !decided && !settingsOpen;

  return (
    <>
      {showBanner ? (
        <section className="consent-banner" aria-label={t("consent.dialogTitle")}>
          <div className="consent-copy">
            <strong>{t("consent.title")}</strong>
            <p>{t("consent.body")}</p>
          </div>
          <div className="consent-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={acceptNecessary}>
              {t("consent.accept")}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={openSettings}>
              {t("consent.manage")}
            </button>
            <Link href="/cookies" className="btn btn-plain btn-sm" onClick={closeSettings}>
              {t("consent.policy")}
            </Link>
          </div>
        </section>
      ) : null}

      <dialog
        ref={dialogRef}
        className="consent-dialog"
        aria-labelledby="consent-dialog-title"
        onClose={closeSettings}
      >
        <div className="consent-dialog-head">
          <h2 id="consent-dialog-title">{t("consent.dialogTitle")}</h2>
          <button
            type="button"
            className="consent-close"
            onClick={closeSettings}
            aria-label={t("consent.close")}
          >
            ×
          </button>
        </div>
        <p className="consent-dialog-intro">{t("consent.dialogIntro")}</p>

        <div className="consent-option">
          <div>
            <strong>{t("consent.necessary")}</strong>
            <p>{t("consent.necessaryDesc")}</p>
          </div>
          <span className="consent-badge">{t("consent.alwaysOn")}</span>
        </div>

        <div className="consent-option" data-disabled="true">
          <div>
            <strong>{t("consent.analytics")}</strong>
            <p>{t("consent.analyticsDesc")}</p>
          </div>
          <span className="consent-badge">{t("consent.notUsed")}</span>
        </div>

        <div className="consent-option" data-disabled="true">
          <div>
            <strong>{t("consent.marketing")}</strong>
            <p>{t("consent.marketingDesc")}</p>
          </div>
          <span className="consent-badge">{t("consent.notUsed")}</span>
        </div>

        <div className="consent-dialog-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => saveChoices({ analytics: false, marketing: false })}
          >
            {t("consent.save")}
          </button>
          <Link href="/cookies" className="btn btn-ghost" onClick={closeSettings}>
            {t("consent.policy")}
          </Link>
        </div>
      </dialog>
    </>
  );
}
