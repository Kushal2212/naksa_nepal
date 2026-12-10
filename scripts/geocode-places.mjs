// One-off geocoding of district headquarters against OpenStreetMap Nominatim.
// Run once; output is committed to data/places.raw.json.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "data/districts.seed.json"), "utf8"));
const OUT = path.join(ROOT, "data/places.raw.json");
const cache = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
const UA = "NaksaGame/0.1 (Nepal geography game; educational)";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function pick(result) {
  if (!result) return null;
  const preferred = result.find((r) => r.class === "place" && ["city", "town", "village", "municipality", "hamlet"].includes(r.type));
  return preferred || result[0];
}

async function geocode(query) {
  if (cache[query]) return cache[query];
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "4");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("namedetails", "1");
  url.searchParams.set("accept-language", "ne,en");
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Nominatim ${res.status} for ${query}`);
  const json = await res.json();
  const hit = pick(json);
  const out = hit
    ? {
        lat: Number(hit.lat),
        lon: Number(hit.lon),
        osmName: hit.name,
        displayName: hit.display_name,
        neName: hit.namedetails?.["name:ne"] || null,
        type: hit.type,
      }
    : null;
  cache[query] = out;
  fs.writeFileSync(OUT, JSON.stringify(cache, null, 2));
  return out;
}

const targets = [
  ...seed.districts.map((d) => ({ id: d.id, query: d.hqQuery, fallback: `${d.hqEn}, Nepal`, kind: "district_hq" })),
  ...seed.extraPlaces.map((p) => ({ id: p.id, query: p.query, fallback: `${p.nameEn}, Nepal`, kind: "province_capital" })),
];

for (const t of targets) {
  if (cache[t.query]) continue;
  try {
    let hit = await geocode(t.query);
    if (!hit) {
      await sleep(1100);
      hit = await geocode(t.fallback);
    }
    console.log(hit ? "ok " : "MISS", t.id, hit?.lat, hit?.lon, hit?.osmName);
    if (!hit) console.log("  tried:", t.query);
  } catch (err) {
    console.log("ERR", t.id, String(err));
  }
  await sleep(1100);
}
console.log("done", Object.keys(cache).length);
