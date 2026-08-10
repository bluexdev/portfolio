import type { MetadataRoute } from "next";
import { getPostSlugs } from "@/lib/data";
import { buildSitemap } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getPostSlugs();
  const englishSlugs = await getPostSlugs("en");
  return buildSitemap(slugs, englishSlugs);
}
