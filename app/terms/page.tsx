import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legalDocs } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: legalDocs.terms.description.en,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <LegalPage slug="terms" />;
}
