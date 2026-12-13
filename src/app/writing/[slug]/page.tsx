import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { ArrowLeft, ArrowRight } from "@/components/Icons";
import ReadingProgress from "@/components/ReadingProgress";
import RelatedNote from "@/components/RelatedNote";
import { TagList } from "@/components/PostCard";
import { formatDate, getAdjacentPosts, getPost, getPostMetas } from "@/lib/posts";
import { asset } from "@/lib/assets";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getPostMetas().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/writing/${post.slug}/` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      tags: post.tags,
    },
  };
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const { previous, next } = getAdjacentPosts(post.slug);

  return (
    <>
      <ReadingProgress />

      <header className="article-hero shell">
        <Link href="/writing/" className="article-back">
          <ArrowLeft width={13} height={13} />
          All writing
        </Link>
        <h1 className="article-title">{post.title}</h1>
        <div className="article-meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime} min read</span>
          <span aria-hidden="true">·</span>
          <TagList tags={post.tags} />
        </div>
      </header>

      <div className="article-body shell">
        <article className="prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeSlug, rehypeHighlight]}
            components={{
              h2: ({ children, id }) => (
                <>
                  {post.slug === "a-small-map-of-the-shape-of-space" && id === "the-hole-is-not-a-thing" ? <RelatedNote noteId="normed-spaces" /> : null}
                  <h2 id={id}>{children}</h2>
                </>
              ),
              img: ({ src, alt }) => (
                <img
                  src={asset(typeof src === "string" ? src : "")}
                  alt={alt ?? ""}
                  loading="lazy"
                />
              ),
            }}
          >
            {post.content}
          </ReactMarkdown>
        </article>

        {post.slug === "the-long-way-around" ? <RelatedNote noteId="analysis-problems" /> : null}

        <div className="article-footer">
          <TagList tags={post.tags} />
          <Link href="/writing/" className="text-button">
            More notes
            <ArrowRight width={13} height={13} />
          </Link>
        </div>

        {previous || next ? (
          <nav className="article-nav" aria-label="Adjacent writing">
            {previous ? (
              <Link href={`/writing/${previous.slug}/`}>
                <small>Previous</small>
                <strong>{previous.title}</strong>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/writing/${next.slug}/`}>
                <small>Next</small>
                <strong>{next.title}</strong>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </div>
    </>
  );
}
