import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Hydrator } from "@/components/site/Hydrator";
import { ConsentManager } from "@/components/site/ConsentManager";
import { SkipLink } from "@/components/site/SkipLink";
import { siteDescription, siteName, siteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: {
    default: "Naksa — Nepal geography game",
    template: "%s · Naksa",
  },
  description: siteDescription,
  authors: [{ name: "Kushal Dahal", url: "https://kushal-dahal.com.np" }],
  creator: "Kushal Dahal",
  publisher: "Kushal Dahal",
  category: "education",
  openGraph: {
    title: "Naksa — Nepal geography game",
    description:
      "Find provinces, districts, local levels, headquarters and provincial capitals across Nepal. Learn the map by playing it.",
    type: "website",
    siteName: "Naksa",
    url: "/",
    locale: "en_NP",
    alternateLocale: "ne_NP",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Naksa — Nepal, from memory." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Naksa — Nepal geography game",
    description:
      "Find provinces, districts, local levels, headquarters and provincial capitals across Nepal. Learn the map by playing it.",
    images: ["/api/og"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f2ea",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body>
        <SkipLink />
        <Hydrator />
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <ConsentManager />
      </body>
    </html>
  );
}
