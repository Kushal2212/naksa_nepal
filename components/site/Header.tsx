"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, Compass, Info, Map } from "lucide-react";
import { LiquidGlassTabBar, type LiquidGlassTab } from "@/components/ui/liquid-glass-tab-bar";
import { usePrefs } from "@/lib/store/prefs";
import { translate } from "@/lib/i18n";
import { BrandMark } from "./BrandMark";

type MsgKey = Parameters<typeof translate>[1];

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function Header() {
  const pathname = usePathname() ?? "";
  const lang = usePrefs((s) => s.lang);
  const toggleLang = usePrefs((s) => s.toggleLang);
  const t = (key: MsgKey) => translate(lang, key);

  const tabs: LiquidGlassTab[] = [
    { href: "/play", label: t("nav.play"), icon: Compass },
    { href: "/explore", label: t("nav.explore"), icon: Map },
    { href: "/stats", label: t("nav.stats"), icon: BarChart3 },
    { href: "/daily", label: t("nav.daily"), icon: CalendarDays },
    { href: "/about", label: t("nav.about"), icon: Info },
  ];
  const activeIndex = tabs.findIndex((item) => isCurrent(pathname, item.href));

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="brand" aria-label={t("common.home")}>
          <span className="brand-mark">
            <BrandMark />
          </span>
          <span>
            नक्सा <span className="brand-ne">Naksa</span>
          </span>
        </Link>

        <LiquidGlassTabBar items={tabs} activeIndex={activeIndex} ariaLabel={t("common.mainNav")} />

        <div className="header-actions">
          <div className="lang-toggle" role="group" aria-label={t("common.language")}>
            <button type="button" aria-pressed={lang === "en"} onClick={() => lang !== "en" && toggleLang()}>
              EN
            </button>
            <button type="button" aria-pressed={lang === "ne"} onClick={() => lang !== "ne" && toggleLang()}>
              ने
            </button>
          </div>
          <Link href="/play" className="btn btn-primary btn-sm">
            {t("nav.play")}
          </Link>
        </div>
      </div>
    </header>
  );
}
