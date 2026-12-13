import type { MetadataRoute } from "next";

const BASE_URL = "https://findyoursoul.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${BASE_URL}/`, lastModified: now, priority: 1 },
    { url: `${BASE_URL}/q/christmas-magic-gift`, lastModified: now, priority: 0.9 },
    { url: `${BASE_URL}/q/forbidden-grimoire`, lastModified: now, priority: 0.9 },
    { url: `${BASE_URL}/q/soul-sanctuary`, lastModified: now, priority: 0.9 },
  ];
}