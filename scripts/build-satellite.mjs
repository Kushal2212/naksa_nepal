// Manual provenance script (not part of `npm run build`): renders the optional
// satellite basemap used by the map's satellite view.
//
// Source: EOxCloudless 2025 by EOX IT Services GmbH (https://cloudless.eox.at),
// contains modified Copernicus Sentinel data 2025, licensed CC BY-NC-SA 4.0.
// The stitched and resampled output is a derivative under the same licence.
// Attribution is shown in the map and in THIRD_PARTY_NOTICES.md.
//
// Requires network access to tiles.maps.eox.at and `sharp` (installed with
// Next.js). Run with: node scripts/build-satellite.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, "public/geo/meta.json"), "utf8"));
const W = meta.width;
const H = meta.height;
const k = meta.projection.scale;
const [tx, ty] = meta.projection.translate;
const Z = Number(process.env.SAT_Z || 10);
const LAYER = process.env.SAT_LAYER || "s2cloudless-2025_3857";
const OUT_W = Number(process.env.SAT_W || 4096);
const OUT = path.join(ROOT, "public/geo/satellite-nepal-2025.jpg");

const T = 256 * 2 ** Z;
const nx = (x) => (((x - tx) / k + Math.PI) / (2 * Math.PI)) * T;
const ny = (y) => ((1 - ((ty - y) / k) / Math.PI) / 2) * T;
const X0 = nx(0);
const X1 = nx(W);
const Y0 = ny(0);
const Y1 = ny(H);
const col0 = Math.floor(X0 / 256);
const col1 = Math.floor(X1 / 256);
const row0 = Math.floor(Y0 / 256);
const row1 = Math.floor(Y1 / 256);

const cacheDir = path.join(os.tmpdir(), `naksa-sat-${LAYER}-z${Z}`);
fs.mkdirSync(cacheDir, { recursive: true });

const jobs = [];
for (let c = col0; c <= col1; c++) for (let r = row0; r <= row1; r++) jobs.push({ c, r });
let next = 0;
let failed = 0;
async function worker() {
  while (next < jobs.length) {
    const { c, r } = jobs[next++];
    const out = path.join(cacheDir, `${Z}-${c}-${r}.jpg`);
    if (fs.existsSync(out) && fs.statSync(out).size > 500) continue;
    const url = `https://tiles.maps.eox.at/wmts/1.0.0/${LAYER}/default/g/${Z}/${r}/${c}.jpg`;
    let lastError;
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (!buf.length) throw new Error("empty tile");
        fs.writeFileSync(out, buf);
        lastError = undefined;
        break;
      } catch (err) {
        lastError = err;
        await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
      }
    }
    if (lastError) {
      console.error(`Failed ${url}: ${lastError.message}`);
      failed++;
    }
  }
}
await Promise.all(Array.from({ length: 12 }, worker));
if (failed) throw new Error(`${failed} satellite tiles failed to download`);
console.log(`Fetched ${jobs.length} tiles (${LAYER}, z${Z})`);

const mosaicW = (col1 - col0 + 1) * 256;
const mosaicH = (row1 - row0 + 1) * 256;
const composites = [];
for (let r = row0; r <= row1; r++) {
  for (let c = col0; c <= col1; c++) {
    composites.push({
      input: path.join(cacheDir, `${Z}-${c}-${r}.jpg`),
      left: (c - col0) * 256,
      top: (r - row0) * 256,
    });
  }
}
const mosaic = await sharp({
  create: { width: mosaicW, height: mosaicH, channels: 3, background: "#0b1a12" },
})
  .composite(composites)
  .jpeg({ quality: 90 })
  .toBuffer();

const cropLeft = Math.round(X0 - col0 * 256);
const cropTop = Math.round(Y0 - row0 * 256);
const cropW = Math.round(X1 - X0);
const cropH = Math.round(Y1 - Y0);
const outH = Math.round((OUT_W * cropH) / cropW);
const image = await sharp(mosaic)
  .extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH })
  .resize(OUT_W, outH, { fit: "fill" })
  .jpeg({ quality: 74, mozjpeg: true })
  .toBuffer();
fs.writeFileSync(OUT, image);
console.log(`Wrote ${path.relative(ROOT, OUT)} (${OUT_W}x${outH}, ${(image.length / 1024 / 1024).toFixed(2)} MB)`);
