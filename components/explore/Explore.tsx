"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { GeoData, Layer, Localized } from "@/lib/geo/types";
import { loadGeo } from "@/lib/geo/load";
import { localLabel, placeLabel } from "@/lib/game/questions";
import { translate, type MsgKey } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";
import { NepalMap } from "@/components/map/NepalMap";

type Tab = "all" | "provinces" | "districts" | "local" | "hqs" | "capitals" | "rivers" | "highways";

interface ExploreItem {
  key: string;
  layer: Layer;
  id: string;
  label: Localized;
  sub?: Localized;
  search: string;
}

const TABS: Tab[] = ["all", "provinces", "districts", "local", "hqs", "capitals", "rivers", "highways"];

const TAB_LAYER: Record<Exclude<Tab, "all">, Layer> = {
  provinces: "provinces",
  districts: "districts",
  local: "local",
  hqs: "hqs",
  capitals: "capitals",
  rivers: "rivers",
  highways: "highways",
};

export function Explore() {
  const lang = usePrefs((s) => s.lang);
  const t = (key: MsgKey, vars?: Record<string, string | number>) => translate(lang, key, vars);

  const [geo, setGeo] = useState<GeoData | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<{ layer: Layer; id: string } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    loadGeo()
      .then((g) => {
        if (!cancelled) setGeo(g);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // "/" jumps to search, as in a command palette.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const provinceById = useMemo(
    () => new Map((geo?.provinces ?? []).map((p) => [p.id, p])),
    [geo?.provinces]
  );
  const districtById = useMemo(
    () => new Map((geo?.districts ?? []).map((d) => [d.id, d])),
    [geo?.districts]
  );
  const placeById = useMemo(() => new Map((geo?.places ?? []).map((p) => [p.id, p])), [geo?.places]);

  const items = useMemo<ExploreItem[]>(() => {
    if (!geo) return [];
    const out: ExploreItem[] = [];

    for (const province of geo.provinces) {
      const capital = placeById.get(province.capitalId);
      out.push({
        key: `provinces:${province.id}`,
        layer: "provinces",
        id: province.id,
        label: province.name,
        sub: capital?.name,
        search: [
          province.name.en,
          province.name.ne,
          ...province.aliases,
          capital?.name.en ?? "",
          capital?.name.ne ?? "",
        ]
          .join(" ")
          .toLowerCase(),
      });
    }

    for (const district of geo.districts) {
      const province = provinceById.get(district.provinceId);
      const hq = placeById.get(district.hqId);
      const label = hq ? placeLabel(hq, geo) : undefined;
      out.push({
        key: `districts:${district.id}`,
        layer: "districts",
        id: district.id,
        label: district.name,
        sub: province?.name,
        search: [
          district.name.en,
          district.name.ne,
          ...district.aliases,
          province?.name.en ?? "",
          province?.name.ne ?? "",
          label?.en ?? "",
          label?.ne ?? "",
        ]
          .join(" ")
          .toLowerCase(),
      });
    }

    for (const local of geo.localLevels) {
      const label = localLabel(local, geo);
      const district = districtById.get(local.districtId);
      const province = provinceById.get(local.provinceId);
      const typeLabelEn = translate("en", `localType.${local.type}` as MsgKey);
      const typeLabelNe = translate("ne", `localType.${local.type}` as MsgKey);
      out.push({
        key: `local:${local.id}`,
        layer: "local",
        id: local.id,
        label,
        sub: district?.name ?? province?.name,
        search: [
          label.en,
          label.ne,
          local.name.en,
          local.name.ne,
          ...local.aliases,
          typeLabelEn,
          typeLabelNe,
          district?.name.en ?? "",
          district?.name.ne ?? "",
          province?.name.en ?? "",
          province?.name.ne ?? "",
        ]
          .join(" ")
          .toLowerCase(),
      });
    }

    for (const place of geo.places) {
      const label = placeLabel(place, geo);
      const district = place.districtId ? districtById.get(place.districtId) : undefined;
      const province = provinceById.get(place.provinceId);
      out.push({
        key: `${place.kind === "province_capital" ? "capitals" : "hqs"}:${place.id}`,
        layer: place.kind === "province_capital" ? "capitals" : "hqs",
        id: place.id,
        label,
        sub: district?.name ?? province?.name,
        search: [
          label.en,
          label.ne,
          place.name.en,
          place.name.ne,
          ...place.aliases,
          district?.name.en ?? "",
          district?.name.ne ?? "",
          province?.name.en ?? "",
          province?.name.ne ?? "",
        ]
          .join(" ")
          .toLowerCase(),
      });
    }

    for (const line of geo.rivers) {
      out.push({
        key: `rivers:${line.id}`,
        layer: "rivers",
        id: line.id,
        label: line.name,
        sub: line.note,
        search: [line.name.en, line.name.ne, ...line.aliases].join(" ").toLowerCase(),
      });
    }

    for (const line of geo.highways) {
      out.push({
        key: `highways:${line.id}`,
        layer: "highways",
        id: line.id,
        label: line.name,
        sub: line.note,
        search: [line.name.en, line.name.ne, ...line.aliases].join(" ").toLowerCase(),
      });
    }

    return out;
  }, [geo, provinceById, districtById, placeById]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => (tab === "all" || item.layer === TAB_LAYER[tab]) && (!q || item.search.includes(q)))
      .sort((a, b) => a.label[lang].localeCompare(b.label[lang], lang === "ne" ? "ne" : "en"));
  }, [items, tab, query, lang]);

  const mapLayer: Layer = selected?.layer ?? (tab === "all" ? "districts" : TAB_LAYER[tab]);

  const lineView: "rivers" | "highways" | "both" | "none" =
    selected?.layer === "rivers" || selected?.layer === "highways"
      ? selected.layer
      : tab === "rivers" || tab === "highways"
        ? (TAB_LAYER[tab] as "rivers" | "highways")
        : tab === "all"
          ? "both"
          : "none";

  const markedPlaces = useMemo(() => {
    if (!selected) return [];
    if (selected.layer === "districts") {
      const d = districtById.get(selected.id);
      return d ? [d.hqId] : [];
    }
    if (selected.layer === "provinces") {
      const p = provinceById.get(selected.id);
      return p ? [p.capitalId] : [];
    }
    return [];
  }, [selected, districtById, provinceById]);

  const selectMapFeature = (id: string) => {
    setSelected({ layer: mapLayer, id });
  };

  if (failed) {
    return (
      <div className="wrap load-block">
        <p>{t("common.error")}</p>
      </div>
    );
  }

  if (!geo) {
    return (
      <div className="wrap load-block">
        <div className="skeleton-map" aria-hidden="true" />
        <p style={{ marginTop: 14 }}>{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="wrap page-head">
        <span className="eyebrow">{t("nav.explore")}</span>
        <h1>{t("explore.title")}</h1>
        <p>{t("explore.clickHint")}</p>
      </div>

      <div className="wrap explore-shell">
        <div className="explore-grid">
          <aside className="explore-side">
            <div className="explore-search">
              <div className="search-box">
                <Search size={17} aria-hidden="true" />
                <label htmlFor="explore-search" className="sr-only">
                  {t("explore.search")}
                </label>
                <input
                  id="explore-search"
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setQuery("");
                      e.currentTarget.blur();
                    }
                  }}
                  placeholder={t("explore.searchPlaceholder")}
                />
              </div>
            </div>

            <div className="explore-tabs" role="group" aria-label={t("explore.search")}>
              {TABS.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={tab === item}
                  onClick={() => setTab(item)}
                >
                  {item === "all" ? t("explore.all") : t(`layer.${TAB_LAYER[item]}` as MsgKey)}
                </button>
              ))}
            </div>

            {filtered.length ? (
              <ul className="explore-list">
                {filtered.map((item) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      aria-current={selected?.layer === item.layer && selected?.id === item.id}
                      onClick={() => setSelected({ layer: item.layer, id: item.id })}
                    >
                      <span>{item.label[lang]}</span>
                      <span className="type">{t(`layer.${item.layer}` as MsgKey)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="explore-empty">{t("explore.noResults")}</p>
            )}
          </aside>

          <div className="explore-main">
            <div className="explore-map">
              <NepalMap
                geo={geo}
                layer={mapLayer}
                lang={lang}
                labels={mapLayer === "provinces" ? "none" : "provinces"}
                lineLayer={lineView}
                tinted
                showPlaces={mapLayer === "hqs" || mapLayer === "capitals"}
                placeLabels={mapLayer === "capitals"}
                markedPlaces={markedPlaces}
                showInset={mapLayer === "districts"}
                interactive
                onPick={selectMapFeature}
                highlight={selected?.id ?? null}
                ariaLabel={t("explore.title")}
              />
            </div>

            <Detail
              geo={geo}
              selected={selected}
              lang={lang}
              t={t}
              onSelect={(layer, id) => setSelected({ layer, id })}
            />
          </div>
        </div>
      </div>
    </>
  );
}

function Detail({
  geo,
  selected,
  lang,
  t,
  onSelect,
}: {
  geo: GeoData;
  selected: { layer: Layer; id: string } | null;
  lang: "en" | "ne";
  t: (key: MsgKey, vars?: Record<string, string | number>) => string;
  onSelect: (layer: Layer, id: string) => void;
}) {
  if (!selected) {
    return (
      <div className="detail-card">
        <span className="eyebrow">{t("explore.details")}</span>
        <h2 className="display" style={{ fontSize: 27, marginTop: 8 }}>
          {t("explore.select")}
        </h2>
        <p className="small" style={{ marginTop: 4 }}>
          {t("explore.clickHint")}
        </p>
      </div>
    );
  }

  if (selected.layer === "districts") {
    const district = geo.districts.find((d) => d.id === selected.id);
    if (!district) return null;
    const province = geo.provinces.find((p) => p.id === district.provinceId);
    const hq = geo.places.find((p) => p.id === district.hqId);
    const neighbours = district.neighborIds
      .map((id) => geo.districts.find((d) => d.id === id))
      .filter(Boolean);
    return (
      <div className="detail-card">
        <span className="eyebrow">{t("layer.districts")}</span>
        <h2 className="display" style={{ fontSize: 27, marginTop: 6 }}>
          {district.name[lang]}
        </h2>
        <div className="detail-grid">
          <Item label={t("explore.province")} value={province?.name[lang] ?? "—"} />
          <Item label={t("explore.hq")} value={hq ? placeLabel(hq, geo)[lang] : "—"} />
          <Item label={t("explore.neighbours")} value={String(neighbours.length)} />
        </div>
        {neighbours.length ? (
          <div style={{ marginTop: 14 }}>
            <span className="small">{t("explore.neighbours")}</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
              {neighbours.map((neighbour) => (
                <button
                  key={neighbour!.id}
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => onSelect("districts", neighbour!.id)}
                >
                  {neighbour!.name[lang]}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  if (selected.layer === "provinces") {
    const province = geo.provinces.find((p) => p.id === selected.id);
    if (!province) return null;
    const capital = geo.places.find((p) => p.id === province.capitalId);
    return (
      <div className="detail-card">
        <span className="eyebrow">{t("layer.provinces")}</span>
        <h2 className="display" style={{ fontSize: 27, marginTop: 6 }}>
          {province.name[lang]}
        </h2>
        <div className="detail-grid">
          <Item label={t("explore.capital")} value={capital ? placeLabel(capital, geo)[lang] : "—"} />
          <Item label={t("common.districts")} value={String(province.districtIds.length)} />
        </div>
      </div>
    );
  }

  if (selected.layer === "local") {
    const local = geo.localLevels.find((l) => l.id === selected.id);
    if (!local) return null;
    const district = geo.districts.find((d) => d.id === local.districtId);
    const province = geo.provinces.find((p) => p.id === local.provinceId);
    return (
      <div className="detail-card">
        <span className="eyebrow">{t("layer.local")}</span>
        <h2 className="display" style={{ fontSize: 27, marginTop: 6 }}>
          {localLabel(local, geo)[lang]}
        </h2>
        <div className="detail-grid">
          <Item label={t("explore.localType")} value={t(`localType.${local.type}` as MsgKey)} />
          <Item label={t("explore.district")} value={district?.name[lang] ?? "—"} />
          <Item label={t("explore.province")} value={province?.name[lang] ?? "—"} />
        </div>
      </div>
    );
  }

  if (selected.layer === "rivers" || selected.layer === "highways") {
    const line = (selected.layer === "rivers" ? geo.rivers : geo.highways).find(
      (l) => l.id === selected.id
    );
    if (!line) return null;
    return (
      <div className="detail-card">
        <span className="eyebrow">{t(`layer.${selected.layer}` as MsgKey)}</span>
        <h2 className="display" style={{ fontSize: 27, marginTop: 6 }}>
          {line.name[lang]}
        </h2>
        <div className="detail-grid">
          <Item label={t("common.length")} value={`${Math.round(line.lengthKm)} ${t("common.km")}`} />
        </div>
        <p className="small" style={{ marginTop: 14 }}>
          {line.note[lang]}
        </p>
      </div>
    );
  }

  const place = geo.places.find((p) => p.id === selected.id);
  if (!place) return null;
  const district = place.districtId ? geo.districts.find((d) => d.id === place.districtId) : undefined;
  const province = geo.provinces.find((p) => p.id === place.provinceId);

  return (
    <div className="detail-card">
      <span className="eyebrow">{place.kind === "province_capital" ? t("common.capital") : t("common.hq")}</span>
      <h2 className="display" style={{ fontSize: 27, marginTop: 6 }}>
        {placeLabel(place, geo)[lang]}
      </h2>
      <div className="detail-grid">
        {district ? <Item label={t("layer.districts")} value={district.name[lang]} /> : null}
        <Item label={t("explore.province")} value={province?.name[lang] ?? "—"} />
        <Item
          label={t("explore.details")}
          value={`${place.lat.toFixed(2)}°N, ${place.lon.toFixed(2)}°E`}
        />
      </div>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
