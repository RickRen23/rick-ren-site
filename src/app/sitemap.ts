import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/site";
import { getPostMetas } from "@/lib/posts";

const base = siteConfig.url.replace(/\/$/, "");

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/writing/`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/notes/`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/gallery/`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/atlas/`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about/`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/contact/`, changeFrequency: "yearly", priority: 0.5 },
  ];

  const posts: MetadataRoute.Sitemap = getPostMetas().map((post) => ({
    url: `${base}/writing/${post.slug}/`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...pages, ...posts];
}
