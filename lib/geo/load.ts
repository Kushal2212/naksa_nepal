import type { GeoData } from "./types";

let cache: Promise<GeoData> | null = null;

async function get<T>(name: string): Promise<T> {
  const res = await fetch(`/geo/${name}.json`);
  if (!res.ok) throw new Error(`Could not load ${name}`);
  return (await res.json()) as T;
}

export function loadGeo(): Promise<GeoData> {
  if (!cache) {
    cache = Promise.all([
      get<GeoData["districts"]>("districts"),
      get<GeoData["localLevels"]>("local-levels"),
      get<GeoData["provinces"]>("provinces"),
      get<GeoData["places"]>("places"),
      get<GeoData["rivers"]>("rivers"),
      get<GeoData["highways"]>("highways"),
      get<GeoData["country"]>("country"),
      get<GeoData["meta"]>("meta"),
    ])
      .then(([districts, localLevels, provinces, places, rivers, highways, country, meta]) => ({
        districts,
        localLevels,
        provinces,
        places,
        rivers,
        highways,
        country,
        meta,
      }))
      .catch((err) => {
        cache = null;
        throw err;
      });
  }
  return cache;
}

/** Project lon/lat to map coordinates using the build-time Mercator fit. */
export function projectLonLat(meta: GeoData["meta"], lon: number, lat: number): [number, number] {
  const { scale, translate } = meta.projection;
  const [tx, ty] = translate;
  const x = scale * (lon * Math.PI) / 180 + tx;
  const y = ty - scale * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  return [x, y];
}

/** Inverse of projectLonLat. */
export function unprojectPoint(meta: GeoData["meta"], x: number, y: number): [number, number] {
  const { scale, translate } = meta.projection;
  const [tx, ty] = translate;
  const lon = (((x - tx) / scale) * 180) / Math.PI;
  const lat = (2 * Math.atan(Math.exp((ty - y) / scale)) - Math.PI / 2) * (180 / Math.PI);
  return [lon, lat];
}
