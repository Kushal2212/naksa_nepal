import type { GeoData } from "@/lib/geo/types";
import { hashSeed, mulberry32, nepalDateKey, shuffle } from "./rng";
import { makeQuestions, type Question } from "./questions";

export interface DailyPlan {
  layer: "provinces" | "districts" | "hqs";
  count: number;
}

/** Two provinces, five districts and three headquarters: the ten-question daily mix. */
export const DAILY_PLAN: DailyPlan[] = [
  { layer: "provinces", count: 2 },
  { layer: "districts", count: 5 },
  { layer: "hqs", count: 3 },
];

export function dailySeed(dateKey: string): number {
  return hashSeed(`naksa-daily-${dateKey}`);
}

function makeDailyQuestionsFor(geo: GeoData, dateKey: string): Question[] {
  const seed = dailySeed(dateKey);
  const rand = mulberry32(seed ^ 0x9e3779b9);
  const parts: Question[] = [];

  DAILY_PLAN.forEach((plan, i) => {
    const questions = makeQuestions({
      geo,
      layer: plan.layer,
      format: "find",
      difficulty: "medium",
      length: plan.count,
      seed: seed + (i + 1) * 2654435761,
    });
    parts.push(...questions);
  });

  return shuffle(parts, rand).map((q, index) => ({
    ...q,
    index,
    id: `daily-${dateKey}-${index}-${q.answerId}`,
  }));
}

/**
 * The daily ten is identical for everyone on the same Nepal date. The date key is
 * passed explicitly by the UI so server and client agree.
 */
export function makeDailyQuestions(geo: GeoData, dateKey = nepalDateKey()): Question[] {
  return makeDailyQuestionsFor(geo, dateKey);
}
