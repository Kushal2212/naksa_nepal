import { distance } from "fastest-levenshtein";

const DROP = new Set([
  "district",
  "river",
  "highway",
  "nadi",
  "province",
  "capital",
  "hq",
  "headquarters",
  "the",
]);

export function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    // Keep combining marks so Devanagari vowel signs stay distinct from each other.
    .replace(/[^\p{L}\p{N}\p{M}\s]/gu, " ")
    .split(/\s+/)
    .filter((word) => word && !DROP.has(word))
    .join("");
}

/** Compare a typed answer with a list of accepted names (English and Nepali). */
export function matchesAnswer(input: string, accepted: string[]): boolean {
  const value = normalizeAnswer(input);
  if (!value) return false;
  return accepted.some((candidate) => {
    const target = normalizeAnswer(candidate);
    if (!target) return false;
    if (value === target) return true;
    // Devanagari needs exact matching; transliteration distance is not meaningful.
    if (/[\u0900-\u097F]/.test(value) || /[\u0900-\u097F]/.test(target)) return false;
    const allowed = target.length < 8 ? 1 : 2;
    return distance(value, target) <= allowed;
  });
}
