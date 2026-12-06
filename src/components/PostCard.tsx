import Link from "next/link";
import { formatDate } from "@/lib/posts";
import type { PostMeta } from "@/lib/types";
import { ArrowUpRight } from "./Icons";

export function TagList({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <ul className="tag-list" aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  );
}

export default function PostCard({ post }: { post: PostMeta }) {
  return (
    <article className="post-card">
      <div className="post-card-meta">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span aria-hidden="true">/</span>
        <span>{post.tags[0] ?? "note"}</span>
      </div>
      <h3>
        <Link href={`/writing/${post.slug}/`}>{post.title}</Link>
      </h3>
      <p>{post.description}</p>
      <div className="post-card-foot">
        <TagList tags={post.tags} />
        <Link href={`/writing/${post.slug}/`} className="round-link" aria-label={`Read ${post.title}`}>
          <ArrowUpRight width={15} height={15} />
        </Link>
      </div>
    </article>
  );
}

export function PostRow({ post, index }: { post: PostMeta; index: number }) {
  return (
    <article className="post-row">
      <span className="post-row-index">{String(index + 1).padStart(2, "0")}</span>
      <div className="post-row-main">
        <div className="post-card-meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true">/</span>
          <span>{post.tags.join(" · ")}</span>
        </div>
        <h3>
          <Link href={`/writing/${post.slug}/`}>{post.title}</Link>
        </h3>
        <p>{post.description}</p>
      </div>
      <Link href={`/writing/${post.slug}/`} className="round-link" aria-label={`Read ${post.title}`}>
        <ArrowUpRight width={15} height={15} />
      </Link>
    </article>
  );
}
