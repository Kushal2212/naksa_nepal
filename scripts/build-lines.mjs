// Build the river and highway line layers from the small OSM extracts in
// data/raw. The heavy source (a Nepal .osm.pbf) is filtered once by
// scripts/extract-lines.py; this script only projects and simplifies.
//
// Projection: exactly the Mercator fit used by build-geo.mjs, so lines and
// district boundaries share one coordinate space.
import fs from "node:fs";
import path from "node:path";
import { geoMercator, geoPath } from "d3-geo";

const ROOT = path.resolve(import.meta.dirname, "..");
const RAW = path.join(ROOT, "data/raw");
const OUT = path.join(ROOT, "public/geo");
const SEED = JSON.parse(fs.readFileSync(path.join(ROOT, "data/lines.seed.json"), "utf8"));

const W = 1000;
const H = 560;
const PAD = 22;
const LINE_SIMPLIFY = Number(process.env.LINE_SIMPLIFY || 0.5);
const MIN_LENGTH_KM = Number(process.env.MIN_LINE_KM || 3);

const read = (name) => JSON.parse(fs.readFileSync(path.join(RAW, name), "utf8"));

const rewind = (fc) => ({
  type: "FeatureCollection",
  features: fc.features.map((f) => {
    const flipRing = (ring) => [...ring].reverse();
    const flipPoly = (poly) => poly.map(flipRing);
    const geom =
      f.geometry.type === "Polygon"
        ? { ...f.geometry, coordinates: flipPoly(f.geometry.coordinates) }
        : { ...f.geometry, coordinates: f.geometry.coordinates.map(flipPoly) };
    return { ...f, geometry: geom };
  }),
});

const outline = rewind(read("npl_admin0.geojson")).features[0];
const projection = geoMercator().fitExtent(
  [
    [PAD, PAD],
    [W - PAD, H - PAD],
  ],
  outline
);
const planar = geoPath(projection);
const round = (n) => Math.round(n * 10) / 10;

const project = ([lon, lat]) => {
  const [x, y] = projection([lon, lat]);
  return [x, y];
};

function perpendicularDistance(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  if (dx === 0 && dy === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))
  );
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function simplify(points, tolerance) {
  if (points.length <= 2) return points;
  const keep = new Array(points.length).fill(false);
  keep[0] = keep[points.length - 1] = true;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [start, end] = stack.pop();
    if (end <= start + 1) continue;
    let worst = -1;
    let index = -1;
    for (let i = start + 1; i < end; i++) {
      const d = perpendicularDistance(points[i], points[start], points[end]);
      if (d > worst) {
        worst = d;
        index = i;
      }
    }
    if (worst > tolerance && index > 0) {
      keep[index] = true;
      stack.push([start, index], [index, end]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

function pathKm(coords) {
  let km = 0;
  for (let i = 1; i < coords.length; i++) {
    const [lon1, lat1] = coords[i - 1];
    const [lon2, lat2] = coords[i];
    const dx = (lon2 - lon1) * Math.cos((((lat1 + lat2) / 2) * Math.PI) / 180) * 111.32;
    const dy = (lat2 - lat1) * 111.32;
    km += Math.hypot(dx, dy);
  }
  return km;
}

function lengthPx(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  }
  return total;
}

function midpoint(points) {
  const half = lengthPx(points) / 2;
  let walked = 0;
  for (let i = 1; i < points.length; i++) {
    const segment = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    if (walked + segment >= half) {
      const t = segment ? (half - walked) / segment : 0;
      return [
        points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t,
        points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t,
      ];
    }
    walked += segment;
  }
  return points[points.length - 1];
}

function build(kind, filename, seedRows) {
  const fc = read(filename);
  const seedById = new Map(seedRows.map((s) => [s.id, s]));
  const rows = [];
  const missing = [];

  for (const feature of fc.features) {
    const seed = seedById.get(feature.properties.seedId);
    if (!seed) throw new Error(`Unknown seed id ${feature.properties.seedId}`);

    const rawParts = feature.geometry.coordinates;
    const parts = [];
    const all = [];
    for (const raw of rawParts) {
      const projected = raw.map(project);
      const simplified = simplify(projected, LINE_SIMPLIFY);
      if (simplified.length < 2) continue;
      parts.push(simplified);
      all.push(...simplified);
    }
    if (!parts.length) {
      missing.push(seed.id);
      continue;
    }

    const km = rawParts.reduce((sum, part) => sum + pathKm(part), 0);
    if (km < MIN_LENGTH_KM) {
      missing.push(seed.id);
      continue;
    }

    const path = parts
      .map(
        (part) =>
          `M${part.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}`
      )
      .join("");

    const xs = all.map((p) => p[0]);
    const ys = all.map((p) => p[1]);
    const bbox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(round);

    const longest = parts.reduce((best, part) => (lengthPx(part) > lengthPx(best) ? part : best));
    const centre = midpoint(longest).map(round);

    rows.push({
      id: seed.id,
      kind,
      name: { en: seed.nameEn, ne: seed.nameNe },
      aliases: seed.aliases ?? [],
      path,
      centroid: [centre[0], centre[1]],
      bbox,
      lengthKm: Math.round(km),
      note: { en: seed.noteEn, ne: seed.noteNe },
    });
  }

  rows.sort((a, b) => b.lengthKm - a.lengthKm);
  return { rows, missing };
}

const rivers = build("river", "rivers.osm.json", SEED.rivers);
const highways = build("highway", "highways.osm.json", SEED.highways);

if (rivers.missing.length) console.warn("No river geometry:", rivers.missing.join(", "));
if (highways.missing.length) console.warn("No highway geometry:", highways.missing.join(", "));

const write = (name, data) => {
  const json = JSON.stringify(data);
  fs.writeFileSync(path.join(OUT, name), json);
  console.log(name.padEnd(16), (json.length / 1024).toFixed(1) + " KB");
};

fs.mkdirSync(OUT, { recursive: true });
write("rivers.json", rivers.rows);
write("highways.json", highways.rows);

// Record the OSM licence in the shared metadata, without duplicating it.
const metaPath = path.join(OUT, "meta.json");
const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
const osm = {
  name: "Rivers and national highways",
  publisher: "OpenStreetMap contributors",
  licence: "ODbL 1.0",
  date: "2026-12-11",
};
if (!meta.sources.some((s) => s.publisher === osm.publisher)) {
  meta.sources.push(osm);
  fs.writeFileSync(metaPath, JSON.stringify(meta));
  console.log("meta.json       + OSM source");
}

console.log(`\n${rivers.rows.length} rivers, ${highways.rows.length} highways`);
console.log(
  "bounds",
  planar.bounds(outline).map((p) => p.map((n) => Math.round(n * 10) / 10))
);
