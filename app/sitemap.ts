import type { MetadataRoute } from "next";

const BASE_URL = "https://findyoursoultw.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/q/christmas-magic-gift`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/q/forbidden-grimoire`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/q/soul-sanctuary`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/q/christmas-role-flash`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}