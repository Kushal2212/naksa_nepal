import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { District, LocalLevel, Province } from "../lib/geo/types";

function read<T>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "geo", `${name}.json`), "utf8")) as T;
}

const localLevels = read<LocalLevel[]>("local-levels");
const districts = read<District[]>("districts");
const provinces = read<Province[]>("provinces");
const meta = read<{ sources: { name: string; publisher: string; licence: string }[] }>("meta");

describe("local level dataset", () => {
  it("contains all 753 local levels with the official type breakdown", () => {
    expect(localLevels).toHaveLength(753);
    expect(new Set(localLevels.map((l) => l.id)).size).toBe(753);
    const types = localLevels.reduce<Record<string, number>>((acc, l) => {
      acc[l.type] = (acc[l.type] ?? 0) + 1;
      return acc;
    }, {});
    expect(types).toEqual({
      metropolis: 6,
      "sub-metropolis": 11,
      municipality: 276,
      "rural-municipality": 460,
    });
  });

  it("has the expected local levels in each province", () => {
    const counts = localLevels.reduce<Record<string, number>>((acc, l) => {
      acc[l.provinceId] = (acc[l.provinceId] ?? 0) + 1;
      return acc;
    }, {});
    expect(counts).toEqual({
      koshi: 137,
      madhesh: 136,
      bagmati: 119,
      gandaki: 85,
      lumbini: 109,
      karnali: 79,
      sudurpashchim: 88,
    });
  });

  it("places every local level inside an existing district and its province", () => {
    const districtById = new Map(districts.map((d) => [d.id, d]));
    const provinceIds = new Set(provinces.map((p) => p.id));
    expect(new Set(localLevels.map((l) => l.districtId)).size).toBe(77);
    for (const local of localLevels) {
      const district = districtById.get(local.districtId);
      expect(district, local.id).toBeDefined();
      expect(local.provinceId).toBe(district!.provinceId);
      expect(provinceIds.has(local.provinceId)).toBe(true);
      expect(local.name.en.length).toBeGreaterThan(0);
      expect(local.name.ne.length).toBeGreaterThan(0);
    }
  });

  it("has drawable geometry with sane paths, centroids and bounding boxes", () => {
    for (const local of localLevels) {
      expect(local.path.startsWith("M"), local.id).toBe(true);
      expect(local.path.length, local.id).toBeGreaterThan(10);
      const [x0, y0, x1, y1] = local.bbox;
      expect(x0, local.id).toBeLessThan(x1);
      expect(y0, local.id).toBeLessThan(y1);
      expect(local.centroid[0], local.id).toBeGreaterThanOrEqual(x0);
      expect(local.centroid[0], local.id).toBeLessThanOrEqual(x1);
      expect(local.centroid[1], local.id).toBeGreaterThanOrEqual(y0);
      expect(local.centroid[1], local.id).toBeLessThanOrEqual(y1);
      expect(Number.isFinite(local.centroid[0]) && Number.isFinite(local.centroid[1])).toBe(true);
    }
  });

  it("records both local level data sources in the metadata", () => {
    expect(
      meta.sources.some(
        (s) => s.publisher === "Open Knowledge Nepal, Local Boundaries" && s.licence === "CC BY 4.0"
      )
    ).toBe(true);
    expect(
      meta.sources.some(
        (s) => s.publisher === "Thomas Brinkhoff, City Population" && s.licence === "CC BY 4.0"
      )
    ).toBe(true);
  });
});
