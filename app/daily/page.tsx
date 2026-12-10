import type { Metadata } from "next";
import { DailyClient } from "@/components/game/DailyClient";
import { nepalDateKey } from "@/lib/game/rng";

export const metadata: Metadata = {
  title: "Daily ten",
  description: "Ten Nepal geography questions, the same for everyone, seeded by today's date in Nepal.",
};

export default function DailyPage() {
  return <DailyClient dateKey={nepalDateKey()} />;
}
