import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legalDocs } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: legalDocs.refunds.description.en,
  alternates: { canonical: "/refunds" },
};

export default function RefundsPage() {
  return <LegalPage slug="refunds" />;
}
