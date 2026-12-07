import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-config";

const PUBLIC_SITEMAP_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/install", changeFrequency: "weekly", priority: 0.9 },
  { path: "/policies", changeFrequency: "monthly", priority: 0.85 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.85 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.85 },
  { path: "/app", changeFrequency: "weekly", priority: 0.75 },
  { path: "/bible", changeFrequency: "weekly", priority: 0.75 },
  { path: "/hymns", changeFrequency: "weekly", priority: 0.75 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return PUBLIC_SITEMAP_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
