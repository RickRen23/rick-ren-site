import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Post, PostMeta } from "@/lib/types";

const writingDirectory = path.join(process.cwd(), "src", "content", "writing");

function readingTime(content: string): number {
  const words = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const cjk = (content.match(/[\u3400-\u9fff]/g) ?? []).length;
  return Math.max(1, Math.round(words / 220 + cjk / 420));
}

function readPostFile(fileName: string): Post {
  const slug = fileName.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(writingDirectory, fileName), "utf8");
  const { data, content } = matter(raw);

  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    date: String(data.date ?? "2026-01-01"),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    content,
    readingTime: readingTime(content),
  };
}

export function getAllPosts(): Post[] {
  if (!fs.existsSync(writingDirectory)) return [];

  return fs
    .readdirSync(writingDirectory)
    .filter((file) => file.endsWith(".md"))
    .map(readPostFile)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

export function getPostMetas(): PostMeta[] {
  return getAllPosts().map(({ content: _content, readingTime: _readingTime, ...meta }) => meta);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${date}T12:00:00Z`));
}

export function getAdjacentPosts(slug: string): {
  previous?: PostMeta;
  next?: PostMeta;
} {
  const metas = getPostMetas();
  const index = metas.findIndex((post) => post.slug === slug);
  if (index === -1) return {};
  return {
    previous: metas[index + 1],
    next: metas[index - 1],
  };
}
