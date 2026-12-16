"use client";

import Link from "next/link";
import { legalDocs, legalInfo, legalOrder, type LegalSlug, type Localized } from "@/lib/legal";
import { usePrefs } from "@/lib/store/prefs";

export function LegalPage({ slug }: { slug: LegalSlug }) {
  const lang = usePrefs((s) => s.lang);
  const doc = legalDocs[slug];
  const l = (value: Localized) => value[lang];

  return (
    <div className="wrap-narrow legal-doc">
      <div className="page-head legal-head">
        <span className="eyebrow">{l(doc.shortTitle)}</span>
        <h1>{l(doc.title)}</h1>
        <p className="legal-updated">
          {lang === "ne" ? "अन्तिम अद्यावधिक" : "Last updated"}: {lang === "ne" ? legalInfo.updatedNe : legalInfo.updated}
        </p>
        <p>{l(doc.description)}</p>
        <p className="legal-operator">
          {lang === "ne" ? "सञ्चालक" : "Operated by"} {lang === "ne" ? legalInfo.operatorNe : legalInfo.operator},{" "}
          {lang === "ne" ? legalInfo.countryNe : legalInfo.country} ·{" "}
          <a href={`mailto:${legalInfo.email}`}>{legalInfo.email}</a>
        </p>
      </div>

      <nav className="legal-nav" aria-label={lang === "ne" ? "कानुनी नीतिहरू" : "Legal policies"}>
        {legalOrder.map((item) => {
          const other = legalDocs[item];
          return (
            <Link key={item} href={`/${item}`} aria-current={item === slug ? "page" : undefined}>
              {l(other.shortTitle)}
            </Link>
          );
        })}
      </nav>

      <article className="prose legal-body">
        {doc.sections.map((section, index) => (
          <section key={`${section.heading.en}-${index}`}>
            <h2>{l(section.heading)}</h2>
            {section.paragraphs?.map((paragraph, i) => <p key={i}>{l(paragraph)}</p>)}
            {section.bullets ? (
              <ul>
                {section.bullets.map((bullet, i) => (
                  <li key={i}>{l(bullet)}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </article>

      <aside className="legal-contact">
        <h2>{lang === "ne" ? "प्रश्न वा अनुरोध" : "Questions or requests"}</h2>
        <p>
          {lang === "ne"
            ? "गोपनीयता, प्रतिलिपि अधिकार वा यी नीतिबारे प्रश्न भएमा इमेल गर्नुहोस्।"
            : "For privacy, copyright or policy questions, email us and we will respond as soon as we can."}
        </p>
        <a className="btn btn-ghost" href={`mailto:${legalInfo.email}`}>
          {legalInfo.email}
        </a>
      </aside>
    </div>
  );
}
