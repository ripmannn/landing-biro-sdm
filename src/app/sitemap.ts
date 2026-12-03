import type { MetadataRoute } from "next";
import { getPublicAlbums } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const albums = await getPublicAlbums();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/bagan-karyawan`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/album`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const albumRoutes: MetadataRoute.Sitemap = albums.map((alb) => ({
    url: `${baseUrl}/album/${alb.slug}`,
    lastModified: new Date(alb.updated_at || alb.event_date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...albumRoutes];
}
