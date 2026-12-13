#!/usr/bin/env python3
"""One-time extraction of curated rivers and highways from a Nepal OSM extract.

Usage (needs pyosmium and numpy):
    python3 scripts/extract-lines.py /path/to/nepal.osm.pbf data/raw

Writes data/raw/rivers.osm.json and data/raw/highways.osm.json: one feature per
curated seed entry, holding the matched OSM ways as simplified lon/lat lines.
The checked-in repo only needs these small extracts; the .osm.pbf is not
committed. Run `npm run geo:build` afterwards to project them.
"""
import json
import math
import os
import re
import sys

import numpy as np
import osmium

MIN_PART_KM = 0.15
SIMPLIFY_DEG = 0.0004
# Points up to this far outside the national outline are kept, so rivers and
# roads that run along the border (Mahakali, Mechi, Karnali) are not cut away.
BORDER_TOL_DEG = 0.006
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEED_PATH = os.path.join(ROOT, "data", "lines.seed.json")
COUNTRY_PATH = os.path.join(ROOT, "data", "raw", "npl_admin0.geojson")


def norm(value: str) -> str:
    value = value.lower().strip()
    value = value.replace("\u2013", "-").replace("\u2014", "-")
    value = re.sub(r"[.,()\[\]{}]", " ", value)
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def km_between(a, b):
    lon1, lat1 = a
    lon2, lat2 = b
    dx = (lon2 - lon1) * math.cos(math.radians((lat1 + lat2) / 2)) * 111.32
    dy = (lat2 - lat1) * 111.32
    return math.hypot(dx, dy)


def line_km(coords):
    return sum(km_between(coords[i - 1], coords[i]) for i in range(1, len(coords)))


def perpendicular_distance(p, a, b):
    if a == b:
        return math.hypot(p[0] - a[0], p[1] - a[1])
    x, y = p
    x1, y1 = a
    x2, y2 = b
    dx, dy = x2 - x1, y2 - y1
    t = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)
    t = max(0.0, min(1.0, t))
    return math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))


def simplify(points, tolerance):
    if len(points) <= 2:
        return points
    # Iterative Douglas-Peucker so long river courses do not hit Python recursion limits.
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        start, end = stack.pop()
        if end <= start + 1:
            continue
        worst = -1.0
        index = -1
        for i in range(start + 1, end):
            d = perpendicular_distance(points[i], points[start], points[end])
            if d > worst:
                worst = d
                index = i
        if worst > tolerance and index > 0:
            keep[index] = True
            stack.append((start, index))
            stack.append((index, end))
    return [p for p, k in zip(points, keep) if k]


SUFFIX = re.compile(
    r"\s+(river|nadi|khola|highway|rajmarg|rajmarga|rajpath|road)$", re.IGNORECASE
)


def core_name(value: str) -> str:
    return SUFFIX.sub("", norm(value))


def load_seed(path):
    with open(path, encoding="utf-8") as fh:
        seed = json.load(fh)
    targets = {}
    for kind, entries in (("river", seed["rivers"]), ("highway", seed["highways"])):
        for entry in entries:
            names = {norm(n) for n in entry.get("match", []) if n}
            cores = {core_name(n) for n in names}
            cores.add(core_name(entry["nameEn"]))
            patterns = [re.compile(p, re.IGNORECASE) for p in entry.get("patterns", [])]
            # Rivers and highways share some ids (karnali, mahakali, koshi, mechi),
            # so key the collector by kind as well.
            key = f"{kind}:{entry['id']}"
            targets[key] = {
                "id": entry["id"],
                "kind": kind,
                "entry": entry,
                "names": names,
                "cores": cores,
                "strict": bool(entry.get("strict")),
                "patterns": patterns,
            }
    return targets


def matches(seed, candidates):
    for raw in candidates:
        if not raw:
            continue
        for piece in str(raw).split(";"):
            value = norm(piece)
            if not value:
                continue
            if value in seed["names"] or (not seed["strict"] and core_name(value) in seed["cores"]):
                return True
            for pattern in seed["patterns"]:
                if pattern.fullmatch(value):
                    return True
    return False


class CountryClipper:
    """Clip lon/lat lines to the national outline.

    A way can continue into India even in a Nepal extract, because the extract
    keeps complete ways that cross the border. Drawing those tails leaves lines
    floating outside the country shape, so keep only the runs inside the outline
    (plus a small border tolerance).
    """

    def __init__(self, path):
        with open(path, encoding="utf-8") as fh:
            outline = json.load(fh)["features"][0]
        geometry = outline["geometry"]
        polygon = (
            geometry["coordinates"][0][0]
            if geometry["type"] == "MultiPolygon"
            else geometry["coordinates"][0]
        )
        self.ring = np.asarray(polygon, dtype=float)
        self.x1 = self.ring[:-1, 0][None, :]
        self.y1 = self.ring[:-1, 1][None, :]
        self.x2 = self.ring[1:, 0][None, :]
        self.y2 = self.ring[1:, 1][None, :]
        self.minx = float(self.ring[:, 0].min()) - BORDER_TOL_DEG
        self.maxx = float(self.ring[:, 0].max()) + BORDER_TOL_DEG
        self.miny = float(self.ring[:, 1].min()) - BORDER_TOL_DEG
        self.maxy = float(self.ring[:, 1].max()) + BORDER_TOL_DEG

    def _inside(self, points):
        x = points[:, 0][:, None]
        y = points[:, 1][:, None]
        straddles = (self.y1 > y) != (self.y2 > y)
        with np.errstate(divide="ignore", invalid="ignore"):
            cross_x = (self.x2 - self.x1) * (y - self.y1) / (self.y2 - self.y1) + self.x1
        crossings = straddles & (x < cross_x)
        return (crossings.sum(axis=1) % 2) == 1

    def clip(self, points):
        if len(points) < 2:
            return []
        arr = np.asarray(points, dtype=float)
        if (
            arr[:, 0].max() < self.minx
            or arr[:, 0].min() > self.maxx
            or arr[:, 1].max() < self.miny
            or arr[:, 1].min() > self.maxy
        ):
            return []

        keep = self._inside(arr)
        outside = np.flatnonzero(~keep)
        if outside.size:
            dx = arr[outside, 0][:, None] - self.ring[:, 0][None, :]
            dy = arr[outside, 1][:, None] - self.ring[:, 1][None, :]
            near = (dx * dx + dy * dy).min(axis=1) <= BORDER_TOL_DEG * BORDER_TOL_DEG
            keep[outside[near]] = True

        runs = []
        start = None
        for index, ok in enumerate(keep):
            if ok and start is None:
                start = index
            elif not ok and start is not None:
                if index - start >= 2:
                    runs.append(arr[start:index].tolist())
                start = None
        if start is not None and len(arr) - start >= 2:
            runs.append(arr[start:].tolist())
        return runs


CLIPPER = None


class Collector(osmium.SimpleHandler):
    def __init__(self, targets):
        super().__init__()
        self.targets = targets
        self.parts = {key: [] for key in targets}
        self.seen = {key: 0 for key in targets}

    def way(self, way):
        tags = way.tags
        candidates = [
            tags.get("name"),
            tags.get("name:en"),
            tags.get("name:ne"),
            tags.get("name:latin"),
            tags.get("alt_name"),
        ]

        waterway = tags.get("waterway")
        highway = tags.get("highway")
        kind = "river" if waterway == "river" else "highway" if highway in (
            "trunk", "trunk_link", "primary", "primary_link", "secondary", "motorway"
        ) else None
        if kind is None:
            return

        for key, seed in self.targets.items():
            if seed["kind"] != kind:
                continue
            if not matches(seed, candidates):
                continue
            coords = []
            for node in way.nodes:
                try:
                    loc = node.location
                except Exception:
                    loc = None
                if loc is None or not loc.valid():
                    # A way crossing the extract boundary can lose nodes. Break the
                    # line instead of drawing a straight jump across the gap.
                    if len(coords) >= 2:
                        self._add_part(key, coords)
                    coords = []
                    continue
                coords.append([loc.lon, loc.lat])
            if len(coords) >= 2:
                self._add_part(key, coords)

    def _add_part(self, key, coords):
        simplified = simplify(coords, SIMPLIFY_DEG)
        for part in CLIPPER.clip(simplified):
            if len(part) < 2 or line_km(part) < MIN_PART_KM:
                continue
            self.seen[key] += 1
            self.parts[key].append(part)


def main():
    global CLIPPER
    pbf, out_dir = sys.argv[1], sys.argv[2]
    CLIPPER = CountryClipper(COUNTRY_PATH)
    targets = load_seed(SEED_PATH)
    collector = Collector(targets)
    print("Reading", pbf)
    collector.apply_file(pbf, locations=True)
    print("Done reading")

    features = {"river": [], "highway": []}
    for key, seed in targets.items():
        parts = collector.parts[key]
        total = sum(line_km(p) for p in parts)
        if not parts:
            print(f"MISS  {seed['kind']:7} {seed['id']}")
            continue
        print(f"{seed['kind']:7} {seed['id']:20} ways={len(parts):4} km={total:7.1f}")
        geometry = {
            "type": "MultiLineString",
            "coordinates": [
                [[round(x, 5), round(y, 5)] for x, y in part] for part in parts
            ],
        }
        features[seed["kind"]].append(
            {
                "type": "Feature",
                "properties": {
                    "seedId": seed["id"],
                    "name": seed["entry"]["nameEn"],
                    "kind": seed["kind"],
                },
                "geometry": geometry,
            }
        )

    for kind, filename in (("river", "rivers.osm.json"), ("highway", "highways.osm.json")):
        payload = {"type": "FeatureCollection", "features": features[kind]}
        path = f"{out_dir}/{filename}"
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(payload, fh, ensure_ascii=False, separators=(",", ":"))
        print("wrote", path)


if __name__ == "__main__":
    main()
