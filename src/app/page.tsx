import type { Metadata } from "next";
import Link from "next/link";
import Hero from "@/components/Hero";
import PhotoGallery from "@/components/PhotoGallery";
import PostCard from "@/components/PostCard";
import Reveal from "@/components/Reveal";
import SectionHead from "@/components/SectionHead";
import RiemannPanel from "@/components/riemann/RiemannPanel";
import { photos } from "@/content/photos";
import { siteConfig } from "@/content/site";
import { getPostMetas } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Rick Ren",
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const posts = getPostMetas().slice(0, 3);
  const featuredPhotos = photos.slice(0, 3);

  return (
    <>
      <Hero />

      <RiemannPanel />

      <section className="section" aria-labelledby="writing-home-title">
        <div className="shell">
          <Reveal>
            <SectionHead
              eyebrow="01 — Writing"
              title="Notes from the quiet side."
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

      <section className="section" aria-labelledby="photos-home-title">
        <div className="shell">
          <Reveal>
            <SectionHead
              eyebrow="02 — Photos"
              title="A small map of the night."
              href="/photos/"
              linkLabel="All photographs"
            >
              <p>
                A few frames of aurora, cold water, and stars. The camera is mostly an excuse to
                stand outside for a while.
              </p>
            </SectionHead>
          </Reveal>
          <Reveal delay={80}>
            <PhotoGallery photos={featuredPhotos} />
          </Reveal>
          <div className="photos-note">
            <span>Photographs from Wikimedia Commons, credited in place.</span>
            <Link href="/photos/">See the collection</Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="about-home-title">
        <div className="shell about-grid">
          <Reveal>
            <div className="about-portrait" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </Reveal>
          <Reveal className="about-copy" delay={80}>
            <p className="eyebrow">03 — About</p>
            <h2 id="about-home-title">A logician in pursuit of depth.</h2>
            <p>
              I&apos;m Rick Ren — a math student and developer working between logic, AI, and
              computer engineering. I care about the structure beneath the surface: the invariant,
              the boundary, the reason a thing holds.
            </p>
            <p>
              I build quiet interfaces, read too much about logic and philosophy, and take the long
              way around whenever the long way is more interesting. This site is a notebook of that
              detour.
            </p>
            <p>
              Away from the screen, I keep a notebook of questions that are better than their
              answers, play piano, and train with more intensity than is strictly reasonable. Rigor
              and noise, at different scales.
            </p>
            <p className="about-motto">Dive deep. Dive strong.</p>
            <Link href="/about/" className="text-button">
              More about me
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="contact-home-title">
        <div className="shell">
          <div className="contact-grid">
            <div>
              <p className="eyebrow">04 — Contact</p>
              <h2 className="contact-lead" id="contact-home-title">
                Send a little <em>light</em>.
              </h2>
              <p className="contact-copy">
                A question, a good book, a photograph of the sky where you are — all welcome. The
                inbox is small and slow on purpose.
              </p>
              <a className="contact-email" href={`mailto:${siteConfig.email}`}>
                {siteConfig.email}
              </a>
            </div>
            <div className="contact-note">
              <span>For collaborations, corrections, or a quiet hello.</span>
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
