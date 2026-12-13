import type {
  Difficulty,
  District,
  Format,
  GeoData,
  Layer,
  LineFeature,
  Localized,
  Place,
  Province,
} from "@/lib/geo/types";
import { mulberry32, shuffle } from "./rng";

export interface FeatureStat {
  seen: number;
  correct: number;
  lastSeen: number;
}

export type StatsMap = Record<string, FeatureStat>;

export interface QuestionOption {
  id: string;
  label: Localized;
}

export interface Question {
  id: string;
  index: number;
  layer: Layer;
  format: Format;
  difficulty: Difficulty;
  answerId: string;
  /** The feature shown for Name it. */
  featureId?: string;
  prompt: Localized;
  /** Extra qualifier for duplicate headquarters names. */
  hint?: Localized;
  options?: QuestionOption[];
  answerPoint?: [number, number];
}

type AnyFeature = Province | District | Place | LineFeature;

export function isLineLayer(layer: Layer): layer is "rivers" | "highways" {
  return layer === "rivers" || layer === "highways";
}

const WRONG_ATTEMPTS: Record<Difficulty, number> = { easy: 3, medium: 2, hard: 1 };

export function maxAttempts(difficulty: Difficulty): number {
  return WRONG_ATTEMPTS[difficulty];
}

export function featureKey(layer: Layer, id: string): string {
  return `${layer}:${id}`;
}

export function districtAt(geo: GeoData, id: string): District | undefined {
  return geo.districts.find((d) => d.id === id);
}

export function provinceAt(geo: GeoData, id: string): Province | undefined {
  return geo.provinces.find((p) => p.id === id);
}

export function placeAt(geo: GeoData, id: string): Place | undefined {
  return geo.places.find((p) => p.id === id);
}

export function lineAt(geo: GeoData, layer: "rivers" | "highways", id: string): LineFeature | undefined {
  return (layer === "rivers" ? geo.rivers : geo.highways).find((l) => l.id === id);
}

export function featureName(
  geo: GeoData,
  layer: Layer,
  id: string
): Localized | undefined {
  if (layer === "provinces") return provinceAt(geo, id)?.name;
  if (layer === "districts") return districtAt(geo, id)?.name;
  if (isLineLayer(layer)) return lineAt(geo, layer, id)?.name;
  return placeAt(geo, id)?.name;
}

function poolFor(geo: GeoData, layer: Layer): AnyFeature[] {
  switch (layer) {
    case "provinces":
      return geo.provinces;
    case "districts":
      return geo.districts;
    case "hqs":
      return geo.places.filter((p) => p.kind === "district_hq");
    case "capitals":
      return geo.places.filter((p) => p.kind === "province_capital");
    case "rivers":
      return geo.rivers;
    case "highways":
      return geo.highways;
  }
}

export function placeLabel(place: Place, geo: GeoData): Localized {
  const duplicates = geo.places.filter((p) => p.name.en === place.name.en);
  if (duplicates.length < 2) return place.name;
  const district = place.districtId ? districtAt(geo, place.districtId) : undefined;
  if (!district) return place.name;
  return {
    en: `${place.name.en}, ${district.name.en}`,
    ne: `${place.name.ne}, ${district.name.ne}`,
  };
}

function weightedOrder<T>(items: T[], key: (item: T) => string, stats: StatsMap, rand: () => number): T[] {
  return items
    .map((item) => {
      const s = stats[key(item)];
      const misses = s ? Math.max(0, s.seen - s.correct) : 0;
      const age = s ? (Date.now() - s.lastSeen) / 86_400_000 : 30;
      const weight = 1 + misses * 3 + Math.min(2, age / 14);
      return { item, weight: weight * (0.6 + rand() * 0.8) };
    })
    .sort((a, b) => b.weight - a.weight)
    .map((x) => x.item);
}

function pickDistractors(
  geo: GeoData,
  layer: Layer,
  answer: AnyFeature,
  count: number,
  rand: () => number,
  answerLabel: Localized
): AnyFeature[] {
  const pool = poolFor(geo, layer);
  const priority: AnyFeature[] = [];
  let fallback: AnyFeature[] = [];

  if (layer === "districts") {
    const answerDistrict = answer as District;
    const neighbourSet = new Set(answerDistrict.neighborIds);
    priority.push(...geo.districts.filter((d) => neighbourSet.has(d.id)));
    fallback = geo.districts.filter(
      (d) => d.provinceId === answerDistrict.provinceId && d.id !== answer.id
    );
  } else if (layer === "provinces") {
    fallback = geo.provinces.filter((p) => p.id !== answer.id);
  } else if (isLineLayer(layer)) {
    fallback = (layer === "rivers" ? geo.rivers : geo.highways).filter((l) => l.id !== answer.id);
  } else {
    const answerPlace = answer as Place;
    fallback = geo.places.filter(
      (p) => p.kind === answerPlace.kind && p.provinceId === answerPlace.provinceId && p.id !== answer.id
    );
  }

  const labelOf = (f: AnyFeature) =>
    isLineLayer(layer)
      ? (f as LineFeature).name
      : layer === "hqs" || layer === "capitals"
        ? placeLabel(f as Place, geo)
        : (f as Province | District).name;

  const seen = new Set<string>([answerLabel.en]);
  const chosen: AnyFeature[] = [];
  const take = (list: AnyFeature[]) => {
    for (const f of shuffle(list, rand)) {
      if (chosen.length >= count) return;
      const label = labelOf(f).en;
      if (f.id === answer.id || seen.has(label)) continue;
      seen.add(label);
      chosen.push(f);
    }
  };
  take(priority);
  take(fallback);
  if (chosen.length < count) {
    take(pool);
  }
  return chosen.slice(0, count);
}

export interface MakeQuestionsInput {
  geo: GeoData;
  layer: Layer;
  format: Format;
  difficulty: Difficulty;
  length: number;
  seed: number;
  stats?: StatsMap;
  focusWeak?: boolean;
  /** Restrict a round to these feature ids, in a shuffled order. Used for "play the misses". */
  onlyIds?: string[];
}

export function makeQuestions({
  geo,
  layer,
  format,
  difficulty,
  length,
  seed,
  stats,
  focusWeak,
  onlyIds,
}: MakeQuestionsInput): Question[] {
  const rand = mulberry32(seed);
  const basePool = poolFor(geo, layer);
  const pool = onlyIds?.length
    ? basePool.filter((f) => onlyIds.includes(f.id))
    : basePool;
  const ordered = focusWeak && stats
    ? weightedOrder(pool, (f) => featureKey(layer, f.id), stats, rand)
    : shuffle(pool, rand);
  const picked = ordered.slice(0, Math.min(length, ordered.length));

  return picked.map((feature, index) => {
    // A line has no single point to pin, and a polygon has no pin target either.
    const effectiveFormat: Format =
      format === "pin" && layer !== "hqs" && layer !== "capitals" ? "find" : format;
    const isPlace = layer === "hqs" || layer === "capitals";
    const isLine = isLineLayer(layer);
    const label = isPlace
      ? placeLabel(feature as Place, geo)
      : isLine
        ? (feature as LineFeature).name
        : (feature as Province | District).name;
    const q: Question = {
      id: `q${index}-${feature.id}`,
      index,
      layer,
      format: effectiveFormat,
      difficulty,
      answerId: feature.id,
      prompt: label,
    };

    if (effectiveFormat === "name") {
      q.featureId = feature.id;
      const distractors = pickDistractors(geo, layer, feature, 3, rand, label);
      const options = [feature, ...distractors].map((f) => ({
        id: f.id,
        label: isPlace
          ? placeLabel(f as Place, geo)
          : isLine
            ? (f as LineFeature).name
            : (f as Province | District).name,
      }));
      q.options = shuffle(options, rand);
    }

    if (effectiveFormat === "pin") {
      q.answerPoint = (feature as Place).xy;
    }

    if (effectiveFormat === "find" && isPlace) {
      const place = feature as Place;
      q.answerPoint = place.xy;
    }

    return q;
  });
}

export interface AnswerCheck {
  correct: boolean;
}

export function checkPick(question: Question, id: string): boolean {
  return id === question.answerId;
}

/** Localised display label for any layer, with district qualifiers for duplicate HQ names. */
export function featureLabel(
  geo: GeoData,
  layer: Layer,
  id: string,
  lang: "en" | "ne"
): string {
  if (layer === "provinces") return provinceAt(geo, id)?.name[lang] ?? id;
  if (layer === "districts") return districtAt(geo, id)?.name[lang] ?? id;
  if (isLineLayer(layer)) return lineAt(geo, layer, id)?.name[lang] ?? id;
  const place = placeAt(geo, id);
  return place ? placeLabel(place, geo)[lang] : id;
}

/** Every accepted spelling for a typed answer, in English and Nepali. */
export function acceptedAnswers(geo: GeoData, layer: Layer, id: string): string[] {
  const out: string[] = [];
  if (layer === "provinces") {
    const p = provinceAt(geo, id);
    if (!p) return out;
    out.push(p.name.en, p.name.ne, ...p.aliases);
  } else if (layer === "districts") {
    const d = districtAt(geo, id);
    if (!d) return out;
    out.push(d.name.en, d.name.ne, ...d.aliases);
  } else if (isLineLayer(layer)) {
    const line = lineAt(geo, layer, id);
    if (!line) return out;
    out.push(line.name.en, line.name.ne, ...line.aliases);
  } else {
    const place = placeAt(geo, id);
    if (!place) return out;
    const label = placeLabel(place, geo);
    out.push(place.name.en, place.name.ne, label.en, label.ne, ...place.aliases);
    const district = place.districtId ? districtAt(geo, place.districtId) : undefined;
    if (district) out.push(district.name.en, district.name.ne, ...district.aliases);
  }
  return out.filter(Boolean);
}
