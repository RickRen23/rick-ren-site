import type { Metadata } from "next";
import { PostRow } from "@/components/PostCard";
import Reveal from "@/components/Reveal";
import { getPostMetas } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Writing",
  description: "Essays on mathematics, systems, attention, and the long way around.",
  alternates: { canonical: "/writing/" },
};

export default function WritingPage() {
  const posts = getPostMetas();

  return (
    <>
      <header className="page-hero shell">
        <p className="eyebrow page-kicker">Writing</p>
        <h1 className="page-title">
          Essays, notes, and <em>long detours</em>.
        </h1>
        <p className="page-lede">
          Mostly about structures: proofs, systems, software, and the habits that keep a problem
          open long enough for a better question to arrive.
        </p>
        <div className="page-meta">
          <span>{posts.length} notes</span>
          <span aria-hidden="true">·</span>
          <span>English, with a little Chinese</span>
          <span aria-hidden="true">·</span>
          <span>Updated when it&apos;s ready</span>
        </div>
      </header>

      <section className="section" aria-label="All writing">
        <div className="shell">
          <div className="post-list">
            {posts.map((post, index) => (
              <Reveal key={post.slug} delay={index * 40}>
                <PostRow post={post} index={index} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
