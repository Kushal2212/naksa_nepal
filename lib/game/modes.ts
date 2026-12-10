import type { Difficulty, Format, Layer } from "@/lib/geo/types";

export const LAYERS: Layer[] = ["provinces", "districts", "hqs", "capitals"];
export const FORMATS: Format[] = ["find", "name", "pin"];
export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
export const LENGTHS = [5, 10, 20] as const;

/** Formats that make sense for each layer. Provinces and districts have no point to pin. */
export const LAYER_FORMATS: Record<Layer, Format[]> = {
  provinces: ["find", "name"],
  districts: ["find", "name"],
  hqs: ["find", "name", "pin"],
  capitals: ["find", "name", "pin"],
};

export function isLayer(value: string | undefined | null): value is Layer {
  return !!value && (LAYERS as string[]).includes(value);
}

export function isFormat(value: string | undefined | null): value is Format {
  return !!value && (FORMATS as string[]).includes(value);
}

export function isDifficulty(value: string | undefined | null): value is Difficulty {
  return !!value && (DIFFICULTIES as string[]).includes(value);
}

export function formatsFor(layer: Layer): Format[] {
  return LAYER_FORMATS[layer];
}

export function isValidMode(layer: Layer, format: Format): boolean {
  return LAYER_FORMATS[layer].includes(format);
}

/** Layers that can produce a pin-drop round. */
export function isPlaceLayer(layer: Layer): boolean {
  return layer === "hqs" || layer === "capitals";
}

/** How many features a layer can draw from. */
export function poolSize(layer: Layer): number {
  return layer === "provinces" || layer === "capitals" ? 7 : 77;
}

/**
 * Round lengths that make sense for a layer. The seven-item layers offer
 * 5 and all 7 rather than promising a 10- or 20-question round they cannot fill.
 */
export function lengthsFor(layer: Layer): number[] {
  const max = poolSize(layer);
  const options = LENGTHS.filter((n) => n <= max).slice() as number[];
  // Small pools get their own full-length round instead of a length they cannot fill.
  if (max < Math.max(...LENGTHS) && !options.includes(max)) options.push(max);
  return options.sort((a, b) => a - b);
}
