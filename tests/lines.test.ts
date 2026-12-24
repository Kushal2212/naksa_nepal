import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Country, LineFeature } from "../lib/geo/types";
import { acceptedAnswers, featureLabel } from "../lib/game/questions";
import type { GeoData } from "../lib/geo/types";

function read<T>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "geo", `${name}.json`), "utf8")) as T;
}

const rivers = read<LineFeature[]>("rivers");
const highways = read<LineFeature[]>("highways");
const country = read<Country>("country");

const geo = {
  rivers,
  highways,
  districts: [],
  localLevels: [],
  provinces: [],
  places: [],
  country,
  meta: {} as GeoData["meta"],
} satisfies GeoData;

describe.each([
  ["rivers", rivers],
  ["highways", highways],
] as const)("%s layer", (layer, lines) => {
  it("has a usable pool for a short round", () => {
    expect(lines.length).toBeGreaterThanOrEqual(5);
    expect(new Set(lines.map((line) => line.id)).size).toBe(lines.length);
  });

  it("carries both names and real geometry", () => {
    for (const line of lines) {
      expect(line.name.en.length).toBeGreaterThan(0);
      expect(line.name.ne.length).toBeGreaterThan(0);
      expect(line.path.startsWith("M")).toBe(true);
      expect(line.lengthKm).toBeGreaterThan(0);
      expect(line.bbox[0]).toBeLessThan(line.bbox[2]);
      expect(line.bbox[1]).toBeLessThan(line.bbox[3]);
      expect(line.centroid[0]).toBeGreaterThanOrEqual(line.bbox[0]);
      expect(line.centroid[0]).toBeLessThanOrEqual(line.bbox[2]);
      expect(line.centroid[1]).toBeGreaterThanOrEqual(line.bbox[1]);
      expect(line.centroid[1]).toBeLessThanOrEqual(line.bbox[3]);
      expect(featureLabel(geo, layer, line.id, "en")).toBe(line.name.en);
      expect(acceptedAnswers(geo, layer, line.id)).toContain(line.name.ne);
    }
  });

  it("stays inside the national map frame", () => {
    const [[x0, y0], [x1, y1]] = country.bounds;
    for (const line of lines) {
      expect(line.bbox[0]).toBeGreaterThanOrEqual(x0 - 12);
      expect(line.bbox[1]).toBeGreaterThanOrEqual(y0 - 12);
      expect(line.bbox[2]).toBeLessThanOrEqual(x1 + 12);
      expect(line.bbox[3]).toBeLessThanOrEqual(y1 + 12);
    }
  });
});
