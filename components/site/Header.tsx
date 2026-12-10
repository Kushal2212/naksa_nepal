"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LiquidGlassTabBar } from "@/components/ui/liquid-glass-tab-bar";
import { usePrefs } from "@/lib/store/prefs";
import { translate } from "@/lib/i18n";
import { BrandMark } from "./BrandMark";

type MsgKey = Parameters<typeof translate>[1];
type NavItem = { href: string; key: MsgKey };

const nav = [
  { href: "/play", key: "nav.play" },
  { href: "/explore", key: "nav.explore" },
  { href: "/daily", key: "nav.daily" },
  { href: "/stats", key: "nav.stats" },
  { href: "/about", key: "nav.about" },
] as const satisfies readonly NavItem[];

; const liquidNav = [
  { href: "/play", key: "nav.play" },
  { href: "/explore", key: "nav.explore" },
  { href: "/stats", key: "nav.stats" },
  { href: "/daily", key: "nav.daily" },
  { href: "/about", key: "nav.about" },
] as const satisfies readonly NavItem[];

const extraNav = [
  { href: "/daily", key: "nav.daily" },
  { href: "/about", key: "nav.about" },
] as const satisfies readonly NavItem[];

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function Header() {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const lang = usePrefs((s) => s.lang);
  const toggleLang = usePrefs((s) => s.toggleLang);
  const t = (key: MsgKey) => translate(lang, key);

  const renderLink = (item: NavItem) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
    >
      {t(item.key)}
    </Link>
  );

  const liquidLabels: [string, string, string, string, string] = [
    t(liquidNav[0].key),
    t(liquidNav[1].key),
    t(liquidNav[2].key),
    t(liquidNav[3].key),
    t(liquidNav[4].key),
  ];
  const activeTab = liquidNav.findIndex((item) => isCurrent(pathname, item.href));
  const links = nav.map(renderLink);

  return (
    <header className="site-header site-header-liquid">
      <div className="wrap header-inner">
        <Link href="/" className="brand" aria-label="Naksa home">
          <span className="brand-mark">
            <BrandMark />
          </span>
          <span>
            नक्सा <span className="brand-ne">Naksa</span>
          </span>
        </Link>

        <nav className="liquid-nav" aria-label="Main">
          <LiquidGlassTabBar
            key={activeTab}
            labels={liquidLabels}
            defaultIndex={activeTab}
            onChange={(index) => {
              const item = liquidNav[index];
              if (item) router.push(item.href);
            }}
            className="site-liquid-nav"
          />
        </nav>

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

      <div className="mobile-nav" id="mobile-nav">
        <div className="wrap mobile-nav-inner">{links}</div>
      </div>
    </header>
  );
}