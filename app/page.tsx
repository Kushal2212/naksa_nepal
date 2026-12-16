import country from "@/public/geo/country.json";
import provinces from "@/public/geo/provinces.json";
import places from "@/public/geo/places.json";
import { Landing } from "@/components/landing/Landing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const bounds = country.bounds as [[number, number], [number, number]];
  const pad = 16;
  const viewBox = `${bounds[0][0] - pad} ${bounds[0][1] - pad} ${
    bounds[1][0] - bounds[0][0] + pad * 2
  } ${bounds[1][1] - bounds[0][1] + pad * 2}`;

  return (
    <Landing
      countryPath={country.path}
      viewBox={viewBox}
      provinces={provinces.map((p) => ({ id: p.id, path: p.path }))}
      capitals={places.filter((p) => p.kind === "province_capital").map((p) => p.xy as [number, number])}
      hqs={places.filter((p) => p.kind === "district_hq").map((p) => p.xy as [number, number])}
    />
  );
}
