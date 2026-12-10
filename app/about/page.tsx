import type { Metadata } from "next";
import country from "@/public/geo/country.json";
import { AboutContent } from "@/components/about/AboutContent";

export const metadata: Metadata = {
  title: "About",
  description: "Data sources, boundary choices, licences and the scope of Naksa.",
};

export default function AboutPage() {
  const bounds = country.bounds as [[number, number], [number, number]];
  const pad = 18;
  const viewBox = `${bounds[0][0] - pad} ${bounds[0][1] - pad} ${
    bounds[1][0] - bounds[0][0] + pad * 2
  } ${bounds[1][1] - bounds[0][1] + pad * 2}`;

  return <AboutContent countryPath={country.path} viewBox={viewBox} />;
}
