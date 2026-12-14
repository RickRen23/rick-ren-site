import type { Metadata } from "next";
import Link from "next/link";
import Hero from "@/components/Hero";
import MathGallery from "@/components/MathGallery";
import NotebookPreview from "@/components/NotebookPreview";
import PostCard from "@/components/PostCard";
import Reveal from "@/components/Reveal";
import SectionHead from "@/components/SectionHead";
import RiemannPanel from "@/components/riemann/RiemannPanel";
import RiemannSurface from "@/components/riemann/RiemannSurface";
import SurfaceConvergence from "@/components/SurfaceConvergence";
import { gallery } from "@/content/gallery";
import { siteConfig } from "@/content/site";
import { getPostMetas } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Rick Ren",
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const posts = getPostMetas().slice(0, 3);
  const featuredVisuals = gallery.slice(0, 3);

  return (
    <>
      <Hero />

      <RiemannPanel />

      <RiemannSurface />

      <SurfaceConvergence />

      <section className="section" aria-labelledby="writing-home-title">
        <div className="shell">
          <Reveal>
            <SectionHead
              eyebrow="01 — Writing"
              title="Notes from the quiet side."
              titleId="writing-home-title"
              href="/writing/"
              linkLabel="All writing"
            >
              <p>
                Essays on mathematics, systems, attention, and the long way around a problem.
                Written slowly, mostly at night.
              </p>
            </SectionHead>
          </Reveal>
          <div className="post-cards">
            {posts.map((post) => (
              <Reveal key={post.slug} delay={60}>
                <PostCard post={post} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="gallery-home-title">
        <div className="shell">
          <Reveal>
            <SectionHead
              eyebrow="02 — Gallery"
              title="A feeling for structure."
              titleId="gallery-home-title"
              href="/gallery/"
              linkLabel="Explore the gallery"
            >
              <p>
                Linked circles, knotted curves, and chalk on a blackboard.
                A little mathematics you can enjoy before knowing its name.
              </p>
            </SectionHead>
          </Reveal>
          <Reveal delay={80}>
            <MathGallery visuals={featuredVisuals} />
          </Reveal>
          <div className="photos-note">
            <span>Computed geometry and credited blackboard photographs.</span>
            <Link href="/gallery/">See the collection</Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="about-home-title">
        <div className="shell about-grid about-grid-notebook">
          <Reveal>
            <NotebookPreview />
          </Reveal>
          <Reveal className="about-copy" delay={80}>
            <p className="eyebrow">03 — About</p>
            <h2 id="about-home-title">Learning to ask better questions.</h2>
            <p>
              I&apos;m Rick Ren, a mathematics student interested in logic, geometry, and code.
              Right now I&apos;m studying Advanced Calculus, following definitions and proofs
              from the real line into more general spaces.
            </p>
            <p>
              I&apos;m preparing to join a Directed Reading Program (DRP), with prospective
              reading on characteristic classes and <em>Taming of the Mapping Class Group</em>.
            </p>
            <p>
              My notebook is where that work takes shape: explanations, counterexamples,
              and problems that take more than one attempt. You can read a page alongside this introduction.
            </p>
            <p className="about-motto">Dive deep. Dive strong.</p>
            <Link href="/about/" className="text-button">
              More about me
            </Link>
            <Link href="/notes/" className="text-button about-notes-link">Browse the working notes</Link>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="contact-home-title">
        <div className="shell">
          <div className="contact-grid">
            <div>
              <p className="eyebrow">04 — Contact</p>
              <h2 className="contact-lead" id="contact-home-title">
                Keep the questions <em>open</em>.
              </h2>
              <p className="contact-copy">
                Follow the notebook as it grows, or find the code behind these pages.
                Corrections and better arguments are always welcome.
              </p>
              <a className="text-button" href={siteConfig.github} target="_blank" rel="noreferrer">
                Find me on GitHub ↗
              </a>
            </div>
            <div className="contact-note">
              <span>A few ways to follow the work.</span>
              <Link href="/contact/" className="text-button">
                Contact page
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
