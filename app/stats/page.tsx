import type { Metadata } from "next";
import { Stats } from "@/components/stats/Stats";

export const metadata: Metadata = {
  title: "Stats",
  description: "Your local record: accuracy by layer, weak spots and recent rounds.",
};

export default function StatsPage() {
  return <Stats />;
}
