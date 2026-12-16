import type { MetadataRoute } from "next";
import { legalOrder } from "@/lib/legal";
import { siteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/play",
    "/explore",
    "/daily",
    "/stats",
    "/about",
    ...legalOrder.map((slug) => `/${slug}`),
  ];

  return paths.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
