// Build static SVG geometry for the game from OCHA Nepal admin boundaries.
// Source: OCHA / HDX "Nepal - Subnational Administrative Boundaries" (2024),
// itself derived from the Survey Department of Nepal. See /about.
import fs from "node:fs";
import path from "node:path";
import { geoMercator, geoPath } from "d3-geo";
import { topology } from "topojson-server";
import { presimplify, simplify } from "topojson-simplify";
import { feature, neighbors } from "topojson-client";

const ROOT = path.resolve(import.meta.dirname, "..");
const RAW = path.join(ROOT, "data/raw");
const OUT = path.join(ROOT, "public/geo");
const SEED = JSON.parse(fs.readFileSync(path.join(ROOT, "data/districts.seed.json"), "utf8"));
const districtSeedById = new Map(SEED.districts.map((d) => [d.id, d]));

const W = 1000;
const H = 560;
const PAD = 22;
const MIN_WEIGHT = Number(process.env.MIN_WEIGHT || 2);

const read = (name) => JSON.parse(fs.readFileSync(path.join(RAW, name), "utf8"));
const admin0 = read("npl_admin0.geojson");
const admin1 = read("npl_admin1.geojson");
const admin2 = read("npl_admin2.geojson");
const localRaw = read("local-levels.geojson");

const LOCAL_TYPES = new Set([
  "metropolis",
  "sub-metropolis",
  "municipality",
  "rural-municipality",
]);
const slug = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// OCHA name -> seed id
const byPcode = new Map(SEED.districts.map((d) => [d.pcode, d]));
for (const f of admin2.features) {
  if (!byPcode.has(f.properties.adm2_pcode)) {
    throw new Error(`No seed row for ${f.properties.adm2_name} (${f.properties.adm2_pcode})`);
  }
}

// OCHA rings wind the opposite way to d3-geo's spherical convention.
// Without this, d3 thinks each district covers the whole globe.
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

const outlineFeature = rewind(admin0).features[0];
const projection = geoMercator().fitExtent(
  [
    [PAD, PAD],
    [W - PAD, H - PAD],
  ],
  outlineFeature
);

const project = (coord) => {
  const [x, y] = projection(coord);
  return [Math.round(x * 100) / 100, Math.round(y * 100) / 100];
};

const projectGeometry = (geom) => {
  const walk = (c) =>
    typeof c[0] === "number" ? project(c) : c.map(walk);
  return { ...geom, coordinates: walk(geom.coordinates) };
};

const projected = (fc) => ({
  type: "FeatureCollection",
  features: fc.features.map((f) => ({ ...f, geometry: projectGeometry(f.geometry) })),
});

// Give each admin unit a stable slug id before building the topology.
for (const f of admin1.features) {
  const code = f.properties.adm1_pcode.split(".").pop();
  f.properties.seedId = SEED.provinces.find((p) => String(p.code).padStart(3, "0") === code)?.id;
}
for (const f of admin2.features) {
  f.properties.seedId = byPcode.get(f.properties.adm2_pcode).id;
}

// Local levels: 753 features (merged duplicates) with City Population names.
const localIds = new Set();
const localInput = localRaw.features.map((f) => {
  const p = f.properties;
  const district = districtSeedById.get(p.districtId);
  if (!district) throw new Error(`Local level ${p.nameEn}: unknown district ${p.districtId}`);
  if (!LOCAL_TYPES.has(p.type)) throw new Error(`Local level ${p.nameEn}: unknown type ${p.type}`);
  const id = `${p.districtId}-${slug(p.nameEn)}`;
  if (localIds.has(id)) throw new Error(`Duplicate local level id: ${id}`);
  localIds.add(id);
  const aliases = [];
  for (const value of p.aliases ?? []) {
    if (value && value !== p.nameEn && !aliases.some((a) => a.toLowerCase() === value.toLowerCase())) {
      aliases.push(value);
    }
  }
  return {
    type: "Feature",
    properties: {
      id,
      nameEn: p.nameEn,
      nameNe: p.nameNe,
      aliases,
      type: p.type,
      districtId: p.districtId,
      provinceId: district.province,
    },
    geometry: f.geometry,
  };
});
if (localInput.length !== 753) throw new Error(`Expected 753 local levels, got ${localInput.length}`);
const localFC = {
  type: "FeatureCollection",
  features: localInput.map((f) => ({
    ...f,
    geometry: projectGeometry(f.geometry),
  })),
};

const provincesFC = projected(rewind(admin1));
const districtsFC = projected(rewind(admin2));

let topo = topology(
  {
    districts: districtsFC,
    provinces: provincesFC,
    country: projected(admin0),
    localLevels: localFC,
  },
  1e5
);
topo = presimplify(topo);
topo = simplify(topo, MIN_WEIGHT);

const districtFeatures = feature(topo, topo.objects.districts).features;
const provinceFeatures = feature(topo, topo.objects.provinces).features;
const countryFeatures = feature(topo, topo.objects.country).features;
const localFeatures = feature(topo, topo.objects.localLevels).features;

const planar = geoPath();
const roundPath = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10));
const ringPoints = (geom) => {
  const count = (c) => (typeof c[0] === "number" ? 1 : c.reduce((s, x) => s + count(x), 0));
  return count(geom.coordinates);
};
for (const f of districtFeatures) {
  if (ringPoints(f.geometry) < 4) throw new Error(`Degenerate geometry: ${f.properties.adm2_name}`);
}

// Neighbours are computed on the simplified district topology.
const districtOrder = districtFeatures.map((f) => f.properties.seedId);
const nb = neighbors(topo.objects.districts.geometries);

const provinceByCode = new Map(SEED.provinces.map((p) => [p.id, p]));

const districts = districtFeatures
  .map((f) => {
    const seed = districtSeedById.get(f.properties.seedId);
    const centroid = planar.centroid(f);
    const [[x0, y0], [x1, y1]] = planar.bounds(f);
    const i = districtOrder.indexOf(seed.id);
    return {
      id: seed.id,
      name: { en: seed.nameEn, ne: seed.nameNe },
      aliases: seed.aliases,
      provinceId: seed.province,
      hqId: `hq-${seed.id}`,
      neighborIds: [...new Set((nb[i] || []).filter((j) => j !== i))].map((j) => districtOrder[j]),
      path: roundPath(planar(f)),
      centroid: [Math.round(centroid[0] * 10) / 10, Math.round(centroid[1] * 10) / 10],
      bbox: [
        Math.round(x0 * 10) / 10,
        Math.round(y0 * 10) / 10,
        Math.round(x1 * 10) / 10,
        Math.round(y1 * 10) / 10,
      ],
    };
  })
  .sort((a, b) => a.id.localeCompare(b.id));

const provinces = provinceFeatures
  .map((f) => {
    const p = provinceByCode.get(f.properties.seedId);
    const centroid = planar.centroid(f);
    return {
      id: p.id,
      code: p.code,
      name: { en: p.nameEn, ne: p.nameNe },
      aliases: [],
      capitalId: `capital-${p.id}`,
      districtIds: districts.filter((d) => d.provinceId === p.id).map((d) => d.id),
      path: roundPath(planar(f)),
      centroid: [Math.round(centroid[0] * 10) / 10, Math.round(centroid[1] * 10) / 10],
    };
  })
  .sort((a, b) => a.code - b.code);

const country = {
  path: roundPath(planar(countryFeatures[0])),
  bounds: planar.bounds(countryFeatures[0]).map((p) => p.map((n) => Math.round(n * 10) / 10)),
};

// HQ coordinates from GeoNames (matched to the district), with three manual fixes.
const geo = JSON.parse(fs.readFileSync(path.join(ROOT, "data/hq-coords.json"), "utf8"));
const override = {
  besisahar: [28.23111, 84.3775],
  sandhikharka: [27.9736, 83.1334],
  narayan: [28.84434, 81.71011],
};

const places = [];
for (const d of SEED.districts) {
  const g = override[d.hqEn.toLowerCase()] || geo[d.id];
  if (!g) throw new Error(`No coordinates for ${d.nameEn} HQ ${d.hqEn}`);
  const [lat, lon] = Array.isArray(g) ? g : [g.lat, g.lon];
  const xy = project([lon, lat]);
  places.push({
    id: `hq-${d.id}`,
    kind: "district_hq",
    districtId: d.id,
    provinceId: d.province,
    name: { en: d.hqEn, ne: d.hqNe },
    aliases: [d.hqEn.toLowerCase(), ...d.hqAliases].filter(Boolean),
    lat,
    lon,
    xy,
  });
}

// Provincial capitals. Five coincide with a district HQ; two are separate.
const capitalDistrict = {
  koshi: "morang",
  madhesh: "dhanusha",
  bagmati: "makwanpur",
  gandaki: "kaski",
  karnali: "surkhet",
};
for (const p of SEED.provinces) {
  const extra = SEED.extraPlaces.find((e) => e.province === p.id);
  const districtId = capitalDistrict[p.id];
  if (districtId) {
    const hq = places.find((pl) => pl.districtId === districtId);
    places.push({
      id: `capital-${p.id}`,
      kind: "province_capital",
      provinceId: p.id,
      districtId,
      name: { en: p.capitalEn, ne: p.capitalNe },
      aliases: [p.capitalEn.toLowerCase()],
      lat: hq.lat,
      lon: hq.lon,
      xy: hq.xy,
    });
  } else if (extra) {
    const g = geo[extra.id];
    if (!g) throw new Error(`No coordinates for ${extra.nameEn}`);
    places.push({
      id: `capital-${p.id}`,
      kind: "province_capital",
      provinceId: p.id,
      name: { en: extra.nameEn, ne: extra.nameNe },
      aliases: extra.aliases,
      lat: g.lat,
      lon: g.lon,
      xy: project([g.lon, g.lat]),
    });
  }
}

// Validate: every place must fall inside its district / province polygon.
function inRing(pt, ring) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inPolygon(pt, geom) {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  return polys.some((rings) => inRing(pt, rings[0]) && !rings.slice(1).some((r) => inRing(pt, r)));
}
const districtGeom = new Map(districtFeatures.map((f) => [f.properties.seedId, f.geometry]));
const problems = [];
for (const pl of places) {
  if (pl.kind === "district_hq" && !inPolygon(pl.xy, districtGeom.get(pl.districtId))) {
    problems.push(`${pl.name.en} (${pl.districtId}) outside its district`);
  }
}
if (problems.length) {
  console.warn("WARN place checks:\n " + problems.join("\n "));
}

// Local levels: projected and simplified in the same topology as the districts.
const districtById = new Map(districts.map((d) => [d.id, d]));
const localLevels = localFeatures
  .map((f) => {
    if (ringPoints(f.geometry) < 4) throw new Error(`Degenerate local level geometry: ${f.properties.nameEn}`);
    const centroid = planar.centroid(f);
    const [[x0, y0], [x1, y1]] = planar.bounds(f);
    // OKNP local polygons and OCHA district polygons disagree slightly at the
    // border (Byans, Susta), so require overlap rather than centroid containment.
    const dGeom = districtGeom.get(f.properties.districtId);
    const d = districtById.get(f.properties.districtId);
    const polys =
      f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    const vertices = polys.flatMap((rings) => rings[0]);
    const overlaps =
      !!dGeom &&
      !!d &&
      (inPolygon(centroid, dGeom) ||
        vertices.some((pt) => inPolygon(pt, dGeom)) ||
        inPolygon(d.centroid, f.geometry));
    if (!overlaps) {
      throw new Error(
        `Local level ${f.properties.nameEn} (${f.properties.districtId}) does not overlap its district`
      );
    }
    return {
      id: f.properties.id,
      name: { en: f.properties.nameEn, ne: f.properties.nameNe },
      aliases: f.properties.aliases ?? [],
      type: f.properties.type,
      districtId: f.properties.districtId,
      provinceId: f.properties.provinceId,
      path: roundPath(planar(f)),
      centroid: [Math.round(centroid[0] * 10) / 10, Math.round(centroid[1] * 10) / 10],
      bbox: [
        Math.round(x0 * 10) / 10,
        Math.round(y0 * 10) / 10,
        Math.round(x1 * 10) / 10,
        Math.round(y1 * 10) / 10,
      ],
    };
  })
  .sort((a, b) => a.id.localeCompare(b.id));
if (localLevels.length !== 753) throw new Error(`Expected 753 local levels after simplify, got ${localLevels.length}`);
if (new Set(localLevels.map((l) => l.id)).size !== localLevels.length) {
  throw new Error("Duplicate local level ids after build");
}

const meta = {
  viewBox: `0 0 ${W} ${H}`,
  width: W,
  height: H,
  projection: {
    type: "mercator",
    scale: projection.scale(),
    translate: projection.translate(),
  },
  sources: [
    {
      name: "Nepal subnational administrative boundaries",
      publisher: "OCHA / HDX, derived from the Survey Department of Nepal",
      licence: "CC BY 3.0 IGO",
      date: "2024-03-14",
    },
    {
      name: "Place coordinates",
      publisher: "GeoNames",
      licence: "CC BY 4.0",
    },
    {
      name: "Local level boundaries",
      publisher: "Open Knowledge Nepal, Local Boundaries",
      licence: "CC BY 4.0",
      date: localRaw.metadata?.prepared,
    },
    {
      name: "Local level names and status",
      publisher: "Thomas Brinkhoff, City Population",
      licence: "CC BY 4.0",
      date: localRaw.metadata?.prepared,
    },
  ],
  generatedAt: new Date().toISOString().slice(0, 10),
};

fs.mkdirSync(OUT, { recursive: true });
const write = (name, data) => {
  const json = JSON.stringify(data);
  fs.writeFileSync(path.join(OUT, name), json);
  console.log(name.padEnd(18), (json.length / 1024).toFixed(1) + " KB");
};
write("districts.json", districts);
write("local-levels.json", localLevels);
write("provinces.json", provinces);
write("places.json", places);
write("country.json", country);
write("meta.json", meta);
console.log(
  `\n${districts.length} districts, ${localLevels.length} local levels, ${provinces.length} provinces, ${places.length} places`
);
