"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { select } from "d3-selection";
import { zoom, zoomIdentity, ZoomBehavior, ZoomTransform } from "d3-zoom";
import { Map as MapIcon, Minus, Plus, RotateCcw, Satellite } from "lucide-react";
import type { GeoData, Lang, Layer } from "@/lib/geo/types";
import { localLabel } from "@/lib/game/questions";
import { translate, type MsgKey } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";

const TINTS = ["#e9eef1", "#f6ead9", "#e8ecf2", "#f3eee3", "#f7e8dc", "#e6e9f0", "#f2ead8"];
const VALLEY = ["kathmandu", "lalitpur", "bhaktapur"];
const SATELLITE_SRC = "/geo/satellite-nepal-2025.jpg";

export interface NepalMapProps {
  geo: GeoData;
  layer: Layer;
  lang?: Lang;
  className?: string;
  labels?: "none" | "provinces" | "districts" | "lines" | "all";
  /** Which line network to draw. Defaults to the active layer when it is a line layer. */
  lineLayer?: "rivers" | "highways" | "both" | "none";
  /** Fill provinces with the seven quiet tints. Medium and hard use outlines only. */
  tinted?: boolean;
  /** Borders: "all", "provinces", or "none". */
  borders?: "all" | "provinces" | "none";
  showPlaces?: boolean;
  /** Keep place names visible even at base zoom (used in easy Find it). */
  placeLabels?: boolean;
  /** Suppress the label on the highlighted place while it is the answer being asked for. */
  hideHighlightLabel?: boolean;
  /** Keep this line's label when decluttering, without styling it as the answer. */
  priorityLabelId?: string | null;
  /** Extra place ids to draw without revealing every place, e.g. a district's HQ in Explore. */
  markedPlaces?: string[];
  showInset?: boolean;
  /** Native hover tooltips with district/place names. Disable while a question is being asked. */
  showTooltips?: boolean;
  interactive?: boolean;
  pinMode?: boolean;
  onPick?: (id: string) => void;
  onMapClick?: (xy: [number, number]) => void;
  highlight?: string | null;
  correct?: string | null;
  wrong?: string | null;
  guess?: [number, number] | null;
  answerPoint?: [number, number] | null;
  showGuessLine?: boolean;
  lineLabel?: string;
  dimOthers?: boolean;
  frameKey?: string;
  /** Change this when a new question starts to return the map to the full country. */
  resetKey?: string;
  ariaLabel: string;
  children?: React.ReactNode;
}

function kmPerPixel(geo: GeoData): number {
  const pxPerDegree = (geo.meta.projection.scale * Math.PI) / 180;
  const kmPerDegree = 111.32 * Math.cos((28.4 * Math.PI) / 180);
  return kmPerDegree / pxPerDegree;
}

function niceDistance(km: number): number {
  const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500];
  return steps.find((s) => s >= km) ?? 500;
}

export function NepalMap({
  geo,
  layer,
  lang = "en",
  className,
  labels = "none",
  lineLayer,
  tinted = true,
  borders = "all",
  showPlaces = false,
  placeLabels = false,
  hideHighlightLabel = false,
  priorityLabelId = null,
  markedPlaces,
  showInset = false,
  showTooltips = true,
  interactive = false,
  pinMode = false,
  onPick,
  onMapClick,
  highlight,
  correct,
  wrong,
  guess,
  answerPoint,
  showGuessLine = false,
  lineLabel,
  dimOthers = false,
  frameKey,
  resetKey,
  ariaLabel,
  children,
}: NepalMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const transformRef = useRef<ZoomTransform>(zoomIdentity);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const [k, setK] = useState(1);
  const [mounted, setMounted] = useState(false);
  const satellite = usePrefs((s) => s.satellite);
  const setSatellite = usePrefs((s) => s.setSatellite);
  const countryClipId = `naksa-country-${useId().replace(/:/g, "")}`;
  const tr = (key: MsgKey) => translate(lang, key);

  const provinceById = useMemo(() => new Map(geo.provinces.map((p) => [p.id, p])), [geo.provinces]);
  const districtById = useMemo(() => new Map(geo.districts.map((d) => [d.id, d])), [geo.districts]);
  const localById = useMemo(() => new Map(geo.localLevels.map((l) => [l.id, l])), [geo.localLevels]);
  const placeById = useMemo(() => new Map(geo.places.map((p) => [p.id, p])), [geo.places]);
  const riverById = useMemo(() => new Map(geo.rivers.map((r) => [r.id, r])), [geo.rivers]);
  const highwayById = useMemo(() => new Map(geo.highways.map((h) => [h.id, h])), [geo.highways]);

  const activeLineLayer =
    lineLayer ?? (layer === "rivers" || layer === "highways" ? layer : "none");
  const lineFeatures = useMemo(() => {
    if (activeLineLayer === "none") return [];
    const out: { line: GeoData["rivers"][number]; kind: "rivers" | "highways" }[] = [];
    if (activeLineLayer === "rivers" || activeLineLayer === "both") {
      out.push(...geo.rivers.map((line) => ({ line, kind: "rivers" as const })));
    }
    if (activeLineLayer === "highways" || activeLineLayer === "both") {
      out.push(...geo.highways.map((line) => ({ line, kind: "highways" as const })));
    }
    return out;
  }, [activeLineLayer, geo.rivers, geo.highways]);
  const lineById = useMemo(
    () => (layer === "highways" ? highwayById : layer === "rivers" ? riverById : undefined),
    [layer, highwayById, riverById]
  );
  const isLineLayer = layer === "rivers" || layer === "highways";

  // Places to show: HQs for the selected layer, or marked places, or correct/wrong answers
  const places = useMemo(() => {
    if (showPlaces) {
      const kind = layer === "capitals" ? "province_capital" : "district_hq";
      return geo.places.filter((p) => p.kind === kind);
    }
    const wanted = new Set<string>();
    if (correct) wanted.add(correct);
    if (highlight) wanted.add(highlight);
    if (wrong) wanted.add(wrong);
    for (const id of markedPlaces ?? []) wanted.add(id);
    if (!wanted.size) return [];
    return geo.places.filter((p) => wanted.has(p.id));
  }, [geo.places, layer, showPlaces, correct, highlight, wrong, markedPlaces]);

  const placeText = (p: GeoData["places"][number]): string => {
    const duplicates = geo.places.filter((x) => x.name.en === p.name.en);
    if (duplicates.length < 2 || !p.districtId) return p.name[lang];
    const d = districtById.get(p.districtId);
    return d ? `${p.name[lang]}, ${d.name[lang]}` : p.name[lang];
  };

  useEffect(() => {
    setMounted(true);
    if (!svgRef.current) return;
    const svg = svgRef.current;
    const z = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 20])
      .translateExtent([
        [-500, -300],
        [1500, 900],
      ])
      .on("zoom", (event) => {
        transformRef.current = event.transform;
        if (groupRef.current) groupRef.current.setAttribute("transform", event.transform.toString());
      })
      .on("end", (event) => {
        setK(event.transform.k);
      });
    const sel = select(svg);
    sel.call(z).on("dblclick.zoom", null);
    zoomRef.current = z;
    return () => {
      sel.on(".zoom", null);
    };
  }, []);

  // Frame the answer (and the guess, if there is one) on reveal.
  useEffect(() => {
    if (!frameKey || !svgRef.current || !zoomRef.current) return;
    let bbox: [number, number, number, number] | null = null;
    if (layer === "provinces" && correct) {
      const p = provinceById.get(correct);
      if (p) {
        const d = geo.districts.filter((x) => x.provinceId === p.id);
        if (d.length) {
          bbox = [
            Math.min(...d.map((x) => x.bbox[0])),
            Math.min(...d.map((x) => x.bbox[1])),
            Math.max(...d.map((x) => x.bbox[2])),
            Math.max(...d.map((x) => x.bbox[3])),
          ];
        }
      }
    } else if (layer === "districts" && correct) {
      const d = districtById.get(correct);
      if (d) bbox = d.bbox;
    } else if (layer === "local" && correct) {
      const l = localById.get(correct);
      if (l) bbox = l.bbox;
    } else if (isLineLayer && correct) {
      const line = lineById?.get(correct);
      if (line) bbox = line.bbox;
    } else if (correct) {
      const p = placeById.get(correct);
      if (p) bbox = [p.xy[0] - 6, p.xy[1] - 6, p.xy[0] + 6, p.xy[1] + 6];
    }
    if (!bbox && answerPoint) {
      bbox = [answerPoint[0] - 6, answerPoint[1] - 6, answerPoint[0] + 6, answerPoint[1] + 6];
    }
    if (!bbox) return;
    let [x0, y0, x1, y1] = bbox;
    if (guess) {
      x0 = Math.min(x0, guess[0] - 8);
      y0 = Math.min(y0, guess[1] - 8);
      x1 = Math.max(x1, guess[0] + 8);
      y1 = Math.max(y1, guess[1] + 8);
    }
    const w = Math.max(24, x1 - x0);
    const h = Math.max(24, y1 - y0);
    const pad = 90;
    // Keep the national shape in view for provinces; tiny districts, local levels and towns can zoom further.
    const maxK =
      layer === "provinces"
        ? 2
        : layer === "districts"
          ? 6
          : layer === "local"
            ? 12
            : isLineLayer
              ? 3.5
              : 4;
    let targetK = Math.min(
      maxK,
      Math.max(1.05, Math.min((geo.meta.width - pad * 2) / w, (geo.meta.height - pad * 2) / h))
    );
    if (w > 500 || h > 350) targetK = Math.max(1, Math.min(1.5, targetK));
    const tx = geo.meta.width / 2 - targetK * ((x0 + x1) / 2);
    const ty = geo.meta.height / 2 - targetK * ((y0 + y1) / 2);
    const target = new ZoomTransform(targetK, tx, ty);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      select(svgRef.current).call(zoomRef.current.transform, target);
      return;
    }
    const start = transformRef.current;
    const startTime = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / 760);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const next = new ZoomTransform(
        start.k + (target.k - start.k) * e,
        start.x + (target.x - start.x) * e,
        start.y + (target.y - start.y) * e
      );
      if (svgRef.current && zoomRef.current) select(svgRef.current).call(zoomRef.current.transform, next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [frameKey, correct, guess, answerPoint, layer, geo, provinceById, districtById, localById, placeById, isLineLayer, lineById]);

  // A new question starts at the full country, whatever the last reveal framed.
  useEffect(() => {
    if (!resetKey || !svgRef.current || !zoomRef.current) return;
    select(svgRef.current).call(zoomRef.current.transform, zoomIdentity);
    setK(1);
  }, [resetKey]);

  const zoomBy = (factor: number) => {
    if (!svgRef.current || !zoomRef.current) return;
    select(svgRef.current).call(zoomRef.current.scaleBy, factor);
  };

  const resetZoom = () => {
    if (!svgRef.current || !zoomRef.current) return;
    select(svgRef.current).call(zoomRef.current.transform, zoomIdentity);
  };

  const handleClick = (event: React.MouseEvent) => {
    if (dragStart.current) {
      const dx = Math.abs(event.clientX - dragStart.current.x);
      const dy = Math.abs(event.clientY - dragStart.current.y);
      if (dx > 5 || dy > 5) return;
    }
    if (!pinMode || !onMapClick || !svgRef.current) return;
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = event.clientX;
    pt.y = event.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const p = pt.matrixTransform(ctm.inverse());
    const tr = transformRef.current;
    const xy: [number, number] = [(p.x - tr.x) / tr.k, (p.y - tr.y) / tr.k];
    onMapClick(xy);
  };

  const handlePick = (id: string) => {
    if (interactive && onPick) onPick(id);
  };

  const focusRegion = (id: string) => {
    const el =
      groupRef.current?.querySelector(`[data-id="${id}"][tabindex="0"]`) ??
      groupRef.current?.querySelector(`[data-id="${id}"]`);
    (el as unknown as { focus?: () => void } | null)?.focus?.();
  };

  /**
   * Arrow keys step to the neighbour that lies most clearly in that direction.
   * Districts use the OCHA neighbour list; provinces and places fall back to geometry.
   */
  const moveFocus = (fromId: string, key: string) => {
    const dir =
      key === "ArrowUp"
        ? [0, -1]
        : key === "ArrowDown"
          ? [0, 1]
          : key === "ArrowLeft"
            ? [-1, 0]
            : key === "ArrowRight"
              ? [1, 0]
              : null;
    if (!dir) return false;

    let origin: [number, number] | undefined;
    let candidates: { id: string; point: [number, number] }[] = [];

    if (layer === "provinces") {
      origin = provinceById.get(fromId)?.centroid;
      candidates = geo.provinces
        .filter((p) => p.id !== fromId)
        .map((p) => ({ id: p.id, point: p.centroid }));
    } else if (layer === "districts") {
      const current = districtById.get(fromId);
      origin = current?.centroid;
      const ids = current?.neighborIds?.length
        ? current.neighborIds
        : geo.districts.filter((d) => d.id !== fromId).map((d) => d.id);
      candidates = ids
        .map((id) => districtById.get(id))
        .filter((d): d is NonNullable<typeof d> => !!d)
        .map((d) => ({ id: d.id, point: d.centroid }));
    } else if (layer === "local") {
      origin = localById.get(fromId)?.centroid;
      candidates = geo.localLevels
        .filter((l) => l.id !== fromId)
        .map((l) => ({ id: l.id, point: l.centroid }));
    } else if (isLineLayer) {
      const pool = layer === "rivers" ? geo.rivers : geo.highways;
      origin = pool.find((l) => l.id === fromId)?.centroid;
      candidates = pool
        .filter((l) => l.id !== fromId)
        .map((l) => ({ id: l.id, point: l.centroid }));
    } else {
      origin = placeById.get(fromId)?.xy;
      candidates = places
        .filter((p) => p.id !== fromId)
        .map((p) => ({ id: p.id, point: p.xy }));
    }

    if (!origin || !candidates.length) return false;

    let best: string | null = null;
    let bestScore = 0.12;
    for (const candidate of candidates) {
      const dx = candidate.point[0] - origin[0];
      const dy = candidate.point[1] - origin[1];
      const length = Math.hypot(dx, dy);
      if (!length) continue;
      const alignment = (dx * dir[0] + dy * dir[1]) / length;
      if (alignment > bestScore) {
        bestScore = alignment;
        best = candidate.id;
      }
    }
    if (!best) return false;
    focusRegion(best);
    return true;
  };

  const onRegionKeyDown = (event: React.KeyboardEvent, id: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlePick(id);
      return;
    }
    if (event.key.startsWith("Arrow") && moveFocus(id, event.key)) {
      event.preventDefault();
    }
  };

  const stateFor = (id: string, kind: "district" | "province" | "local" | "place") => {
    if (correct === id) return "correct";
    if (wrong === id) return "wrong";
    if (highlight === id) return "target";
    if (dimOthers && (correct || highlight)) return "muted";
    return undefined;
  };

  const kmPerPx = kmPerPixel(geo) / k;
  const scaleKm = niceDistance(kmPerPx * 110);
  const scaleWidth = scaleKm / kmPerPx;

  const valleyBox = useMemo(() => {
    const ds = VALLEY.map((id) => districtById.get(id)).filter(Boolean);
    if (!ds.length) return null;
    return [
      Math.min(...ds.map((d) => d!.bbox[0])) - 4,
      Math.min(...ds.map((d) => d!.bbox[1])) - 4,
      Math.max(...ds.map((d) => d!.bbox[2])) + 4,
      Math.max(...ds.map((d) => d!.bbox[3])) + 4,
    ] as [number, number, number, number];
  }, [districtById]);

  const guessPoint = guess;
  const correctDistrict = correct && layer === "districts" ? districtById.get(correct) : undefined;
  const correctProvince = correct && layer === "provinces" ? provinceById.get(correct) : undefined;
  const correctLocal = correct && layer === "local" ? localById.get(correct) : undefined;
  const correctPlace = correct ? placeById.get(correct) : undefined;
  const correctLine = correct && isLineLayer ? lineById?.get(correct) : undefined;
  const answer =
    answerPoint ??
    correctDistrict?.centroid ??
    correctProvince?.centroid ??
    correctLocal?.centroid ??
    correctLine?.centroid ??
    correctPlace?.xy ??
    undefined;

  // -- Rendering --

  // Province/Shape rendering
  const provincePaths = geo.provinces.map((p, i) => (
    <path
      key={p.id}
      d={p.path}
      fill={!satellite && tinted ? TINTS[i % TINTS.length] : "transparent"}
      className={layer === "provinces" ? "province-hit" : "province-shape"}
      data-id={p.id}
      data-state={stateFor(p.id, "province")}
      role={layer === "provinces" ? "button" : undefined}
      tabIndex={layer === "provinces" ? 0 : undefined}
      aria-label={layer === "provinces" ? p.name[lang] : undefined}
      style={{ pointerEvents: layer === "provinces" && interactive ? undefined : "none" }}
      onClick={(e) => {
        e.stopPropagation();
        handlePick(p.id);
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => onRegionKeyDown(e, p.id)}
    />
  ));

  const provinceLabels =
    labels === "provinces" || labels === "all" ? (
      <g>
        {geo.provinces.map((p) => (
          <text key={p.id} x={p.centroid[0]} y={p.centroid[1]} className="province-label">
            {p.name[lang]}
          </text>
        ))}
      </g>
    ) : null;

  const districtPaths = geo.districts.map((d) => (
    <g key={d.id}>
      {/* Invisible hit buffer for touch: 6px transparent stroke */}
      <path
        d={d.path}
        className="district-shape-hit"
        data-id={d.id}
        style={{ pointerEvents: layer === "districts" && interactive ? undefined : "none" }}
        onClick={(e) => {
          e.stopPropagation();
          handlePick(d.id);
        }}
        onPointerDown={(e) => e.stopPropagation()}
      />
      {/* Visible district path */}
      <path
        d={d.path}
        className="district-shape"
        data-id={d.id}
        data-state={stateFor(d.id, "district")}
        role={layer === "districts" ? "button" : undefined}
        tabIndex={layer === "districts" ? 0 : undefined}
        aria-label={layer === "districts" ? d.name[lang] : undefined}
        style={{ pointerEvents: layer === "districts" && interactive ? undefined : "none" }}
        onClick={(e) => {
          e.stopPropagation();
          handlePick(d.id);
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => onRegionKeyDown(e, d.id)}
      >
        {showTooltips ? <title>{d.name[lang]}</title> : null}
      </path>
    </g>
  ));

  const localPaths =
    layer === "local"
      ? geo.localLevels.map((l) => (
          <g key={l.id}>
            <path
              d={l.path}
              className="district-shape-hit"
              data-id={l.id}
              style={{ pointerEvents: interactive ? undefined : "none" }}
              onClick={(e) => {
                e.stopPropagation();
                handlePick(l.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
            />
            <path
              d={l.path}
              className="district-shape local-shape"
              data-id={l.id}
              data-state={stateFor(l.id, "local")}
              role="button"
              tabIndex={0}
              aria-label={localLabel(l, geo)[lang]}
              style={{ pointerEvents: interactive ? undefined : "none" }}
              onClick={(e) => {
                e.stopPropagation();
                handlePick(l.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => onRegionKeyDown(e, l.id)}
            >
              {showTooltips ? <title>{localLabel(l, geo)[lang]}</title> : null}
            </path>
          </g>
        ))
      : null;

  const districtLabels =
    labels === "districts" || labels === "all" ? (
      <g>
        {geo.districts.map((d) => (
          <text
            key={d.id}
            x={d.centroid[0]}
            y={d.centroid[1]}
            className={`district-label${VALLEY.includes(d.id) ? " is-valley" : ""}`}
          >
            {d.name[lang]}
          </text>
        ))}
      </g>
    ) : null;

  const lineLabelIds = useMemo(() => {
    if (labels !== "lines" && labels !== "all") return new Set<string>();
    const priority = priorityLabelId ?? correct;
    const ordered = [...lineFeatures]
      .filter(({ line }) => !(hideHighlightLabel && highlight === line.id))
      .sort((a, b) => {
        if (a.line.id === priority) return -1;
        if (b.line.id === priority) return 1;
        return b.line.lengthKm - a.line.lengthKm;
      });
    const taken: [number, number, number][] = [];
    const ids = new Set<string>();
    for (const { line } of ordered) {
      const [x, y] = line.centroid;
      // Approximate the rendered label box at 9px; suppress a label if it would
      // sit on one already placed, unless it is the answer.
      const width = Math.max(18, line.name[lang].length * 5);
      const clash = taken.some(
        ([tx, ty, tw]) => Math.abs(tx - x) < (tw + width) / 2 + 2 && Math.abs(ty - y) < 11
      );
      if (line.id === priority || !clash) {
        ids.add(line.id);
        taken.push([x, y, width]);
      }
    }
    return ids;
  }, [labels, lineFeatures, priorityLabelId, correct, hideHighlightLabel, highlight, lang]);

  const linePaths = lineFeatures.map(({ line, kind }) => {
    const state = stateFor(line.id, "district");
    const labelled =
      correct === line.id ||
      (lineLabelIds.has(line.id) && !(hideHighlightLabel && highlight === line.id));
    return (
      <g key={`${kind}-${line.id}`} className={`line-feature ${kind}`} data-state={state}>
        <path
          d={line.path}
          className={`line-hit ${kind}`}
          data-id={line.id}
          role={isLineLayer && interactive ? "button" : undefined}
          tabIndex={isLineLayer && interactive ? 0 : undefined}
          aria-label={isLineLayer ? line.name[lang] : undefined}
          style={{ pointerEvents: isLineLayer && interactive ? "stroke" : "none" }}
          onClick={(e) => {
            e.stopPropagation();
            handlePick(line.id);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => onRegionKeyDown(e, line.id)}
        >
          {showTooltips ? <title>{line.name[lang]}</title> : null}
        </path>
        <path
          d={line.path}
          className={`line-visible ${kind}`}
          data-state={state}
          style={{ pointerEvents: "none" }}
        />
        {labelled ? (
          <text
            className="line-label"
            x={line.centroid[0]}
            y={line.centroid[1] - 5}
            textAnchor="middle"
          >
            {line.name[lang]}
          </text>
        ) : null}
      </g>
    );
  });

  return (
    <div
      className={`map-stage ${borders === "none" ? "is-borderless" : ""} ${className ?? ""}`}
      data-zoomed={k > 1.35 ? "true" : undefined}
      data-satellite={satellite ? "true" : undefined}
    >
      <svg
        ref={svgRef}
        className={`nepal-svg ${interactive || pinMode ? "" : "is-static"}`}
        viewBox={geo.meta.viewBox}
        role="group"
        aria-label={ariaLabel}
        onClick={handleClick}
        onMouseDown={(e) => {
          dragStart.current = { x: e.clientX, y: e.clientY };
        }}
      >
        <defs>
          <clipPath id={countryClipId}>
            <path d={geo.country.path} />
          </clipPath>
          <pattern id="naksa-contour" width="90" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
            <path d="M-10 28 Q 22 14 45 28 T 100 28" fill="none" stroke="rgba(28,43,90,0.055)" strokeWidth="1" />
            <path d="M-10 54 Q 22 40 45 54 T 100 54" fill="none" stroke="rgba(28,43,90,0.045)" strokeWidth="1" />
            <path d="M-10 80 Q 22 66 45 80 T 100 80" fill="none" stroke="rgba(28,43,90,0.04)" strokeWidth="1" />
          </pattern>
        </defs>

        {!satellite ? (
          <rect x="-400" y="-300" width="1800" height="1200" fill="url(#naksa-contour)" aria-hidden="true" />
        ) : null}

        <g ref={groupRef} className="map-layer">
          {satellite ? (
            <g clipPath={`url(#${countryClipId})`} aria-hidden="true" pointerEvents="none">
              <image
                href={SATELLITE_SRC}
                x="0"
                y="0"
                width={geo.meta.width}
                height={geo.meta.height}
                preserveAspectRatio="none"
              />
            </g>
          ) : null}
          <path d={geo.country.path} className="country-shape" aria-hidden="true" />

          <g aria-hidden={layer !== "provinces"}>
            {provincePaths}
          </g>

          <g aria-hidden={layer !== "districts"}>
            {districtPaths}
          </g>

          {localPaths ? (
            <g aria-hidden={layer !== "local"} clipPath={`url(#${countryClipId})`}>
              {localPaths}
            </g>
          ) : null}

          {linePaths.length ? <g aria-hidden={!isLineLayer}>{linePaths}</g> : null}

          {labels !== "none" ? (
            <g>
              {provinceLabels}
              {districtLabels}
            </g>
          ) : null}

          {places.length ? (
            <g>
              {places.map((p) => {
                const state = stateFor(p.id, "place");
                const showLabel =
                  placeLabels ||
                  (labels === "all" && k > 1.3) ||
                  correct === p.id ||
                  (highlight === p.id && !hideHighlightLabel) ||
                  (layer === "capitals" && k > 1.1);
                const active = state === "correct" || state === "target";
                return (
                  <g key={p.id} className="place-marker" data-state={state}>
                    {active ? (
                      <circle
                        className="place-halo"
                        cx={p.xy[0]}
                        cy={p.xy[1]}
                        r={9}
                        data-state={state}
                      />
                    ) : null}
                    <circle
                      className="place-dot"
                      cx={p.xy[0]}
                      cy={p.xy[1]}
                      r={active ? 4.6 : 3.4}
                      data-state={state}
                      aria-hidden="true"
                    />
                    {showLabel ? (
                      <text
                        className="place-label"
                        x={p.xy[0]}
                        y={p.xy[1] - 7}
                        textAnchor="middle"
                      >
                        {placeText(p)}
                      </text>
                    ) : null}
                    <circle
                      cx={p.xy[0]}
                      cy={p.xy[1]}
                      r={12}
                      className="place-hit"
                      data-id={p.id}
                      role={interactive ? "button" : undefined}
                      tabIndex={interactive ? 0 : undefined}
                      aria-label={interactive ? placeText(p) : undefined}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePick(p.id);
                      }}
                      onPointerDown={(e) => e.stopPropagation()}
                      onKeyDown={(e) => onRegionKeyDown(e, p.id)}
                    >
                      {showTooltips ? <title>{placeText(p)}</title> : null}
                    </circle>
                  </g>
                );
              })}
            </g>
          ) : null}
        </g>
      </svg>

      <div className="map-controls" role="group" aria-label={tr("map.controls")}>
        <button type="button" onClick={() => zoomBy(1.5)} aria-label={tr("map.zoomIn")} title={tr("map.zoomIn")}>
          <Plus size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => zoomBy(1 / 1.5)} aria-label={tr("map.zoomOut")} title={tr("map.zoomOut")}>
          <Minus size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={resetZoom} aria-label={tr("map.reset")} title={tr("map.reset")}>
          <RotateCcw size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={satellite ? "is-active" : undefined}
          aria-pressed={satellite}
          onClick={() => setSatellite(!satellite)}
          aria-label={satellite ? tr("map.atlas") : tr("map.satellite")}
          title={satellite ? tr("map.atlas") : tr("map.satellite")}
        >
          {satellite ? <MapIcon size={17} aria-hidden="true" /> : <Satellite size={17} aria-hidden="true" />}
        </button>
      </div>

      {satellite ? (
        <p className="map-credit">
          <a href="https://cloudless.eox.at/" target="_blank" rel="noopener noreferrer">
            {tr("map.credit")}
          </a>
          {" · "}
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC BY-NC-SA 4.0
          </a>
        </p>
      ) : null}

      {showInset && valleyBox && (
        <div className="map-inset">
          <div className="inset-title">
            <span>{lang === "ne" ? "काठमाडौं उपत्यका ×6" : "Kathmandu Valley ×6"}</span>
          </div>
          <svg
            viewBox={`${valleyBox[0]} ${valleyBox[1]} ${valleyBox[2] - valleyBox[0]} ${valleyBox[3] - valleyBox[1]}`}
            role="group"
            aria-label={lang === "ne" ? "काठमाडौं उपत्यका" : "Kathmandu Valley inset"}
          >
            {VALLEY.map((id) => {
              const d = districtById.get(id);
              if (!d) return null;
              return (
                <path
                  key={d.id}
                  d={d.path}
                  className="inset-shape"
                  data-id={d.id}
                  data-state={stateFor(d.id, "district")}
                  role={layer === "districts" ? "button" : undefined}
                  tabIndex={layer === "districts" ? 0 : undefined}
                  aria-label={layer === "districts" ? d.name[lang] : undefined}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePick(d.id);
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onKeyDown={(e) => onRegionKeyDown(e, d.id)}
                >
                  {showTooltips ? <title>{d.name[lang]}</title> : null}
                </path>
              );
            })}
            {VALLEY.map((id) => {
              const d = districtById.get(id);
              if (!d) return null;
              return (
                <text
                  key={`${d.id}-label`}
                  x={d.centroid[0]}
                  y={d.centroid[1]}
                  className="inset-label"
                  textAnchor="middle"
                >
                  {d.name[lang]}
                </text>
              );
            })}
          </svg>
        </div>
      )}

      {children}
    </div>
  );
}

export default NepalMap;