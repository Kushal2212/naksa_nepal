import type { Metadata } from "next";
import { ModePicker } from "@/components/game/ModePicker";

export const metadata: Metadata = {
  title: "Play",
  description: "Build a round across Nepal's provinces, districts, local levels, headquarters and provincial capitals.",
};

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function PlayPage({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

  return (
    <ModePicker
      initialLayer={one(params.layer)}
      initialFormat={one(params.format)}
      initialDifficulty={one(params.difficulty)}
      initialLength={one(params.length)}
      initialWeak={one(params.weak) === "1"}
    />
  );
}
