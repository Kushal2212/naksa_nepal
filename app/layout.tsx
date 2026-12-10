import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Hydrator } from "@/components/site/Hydrator";

export const metadata: Metadata = {
  title: {
    default: "Naksa — Nepal geography game",
    template: "%s · Naksa",
  },
  description:
    "Learn Nepal's seven provinces, 77 districts, headquarters and provincial capitals on a map you can read.",
  metadataBase: new URL("https://naksa.example"),
  openGraph: {
    title: "Naksa — Nepal geography game",
    description:
      "Find provinces, districts, headquarters and provincial capitals across Nepal. Learn the map by playing it.",
    type: "website",
    siteName: "Naksa",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Naksa — Nepal, from memory." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Naksa — Nepal geography game",
    description:
      "Find provinces, districts, headquarters and provincial capitals across Nepal. Learn the map by playing it.",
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
        <Hydrator />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
