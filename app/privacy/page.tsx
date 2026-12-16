import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legalDocs } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: legalDocs.privacy.description.en,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <LegalPage slug="privacy" />;
}
