export interface ScoreInput {
  /** 1 for a first-try answer, 2 for a second, 3 for a third. */
  attempt: number;
  clockOn: boolean;
  secondsLeft: number;
  clockTotal: number;
  streak: number;
  hard: boolean;
}

const BASE = [100, 60, 30];

export function scoreAnswer({
  attempt,
  clockOn,
  secondsLeft,
  clockTotal,
  streak,
  hard,
}: ScoreInput): number {
  const base = BASE[Math.max(0, attempt - 1)] ?? 0;
  if (base === 0) return 0;
  const timeBonus =
    clockOn && clockTotal > 0 ? Math.round(20 * Math.max(0, Math.min(1, secondsLeft / clockTotal))) : 0;
  const streakBonus = Math.min(25, Math.max(0, streak) * 5);
  const raw = (base + timeBonus + streakBonus) * (hard ? 1.5 : 1);
  return Math.round(raw);
}

/** Pin-drop score out of 1000. 0–3 km is perfect; the curve is tuned for Nepal's scale. */
export function pinScore(distanceKm: number): number {
  if (distanceKm <= 3) return 1000;
  return Math.round(1000 * Math.exp(-distanceKm / 120));
}
