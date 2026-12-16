import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legalDocs } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Cookie and Storage Policy",
  description: legalDocs.cookies.description.en,
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return <LegalPage slug="cookies" />;
}
