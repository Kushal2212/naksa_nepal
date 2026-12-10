import type { Metadata } from "next";
import { Explore } from "@/components/explore/Explore";

export const metadata: Metadata = {
  title: "Explore",
  description: "Read Nepal district by district: province, headquarters, capital and neighbours.",
};

export default function ExplorePage() {
  return <Explore />;
}
