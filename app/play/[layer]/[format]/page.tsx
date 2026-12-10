import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Game } from "@/components/game/Game";
import { isDifficulty, isFormat, isLayer, isValidMode, lengthsFor } from "@/lib/game/modes";

type Params = Promise<{ layer: string; format: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { layer, format } = await params;
  const layerName = isLayer(layer) ? layer[0].toUpperCase() + layer.slice(1) : "Nepal";
  return {
    title: `${layerName} · ${format}`,
    description: `Play a ${format} round on Nepal's ${layer}.`,
  };
}

export default async function GamePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { layer, format } = await params;
  if (!isLayer(layer) || !isFormat(format) || !isValidMode(layer, format)) {
    redirect(isLayer(layer) ? `/play?layer=${layer}` : "/play");
  }

  const search = await searchParams;
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const rawDifficulty = one(search.difficulty);
  const difficulty = isDifficulty(rawDifficulty) ? rawDifficulty : "easy";
  const rawLength = Number(one(search.length));
  const lengthOptions = lengthsFor(layer);
  const length = lengthOptions.includes(rawLength)
    ? rawLength
    : lengthOptions.includes(10)
      ? 10
      : lengthOptions[lengthOptions.length - 1];
  const weak = one(search.weak) === "1";

  return <Game config={{ layer, format, difficulty, length, weak }} />;
}
