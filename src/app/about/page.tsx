import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import NotebookPreview from "@/components/NotebookPreview";
import RelatedNote from "@/components/RelatedNote";

export const metadata: Metadata = {
  title: "About",
  description:
    "Rick Ren — studying Advanced Calculus and preparing for DRP reading on characteristic classes and mapping class groups.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <>
      <header className="page-hero shell">
        <p className="eyebrow page-kicker">About</p>
        <h1 className="page-title">
          Always another <em>why</em>.
        </h1>
        <p className="page-lede">
          我是 Rick Ren。我喜欢追问一个结论为什么成立。I&apos;m a mathematics student
          working through Advanced Calculus, with a growing interest in the structures behind the proofs.
        </p>
      </header>

      <section className="section" aria-labelledby="about-story">
        <div className="shell about-grid about-grid-notebook">
          <Reveal>
            <NotebookPreview initialNoteId="compactness" />
          </Reveal>
          <Reveal className="about-copy" delay={80}>
            <p className="eyebrow">On my desk</p>
            <h2 id="about-story">Definitions, then the difficult questions.</h2>
            <p>
              My current study is Advanced Calculus: limits, continuity, compactness, and the
              passage from the real line to normed spaces. I like the point where a familiar
              theorem stops working and its hidden assumptions become visible.
            </p>
            <p>
              I&apos;m also preparing to join a Directed Reading Program (DRP). The prospective
              reading topics are characteristic classes and <em>Taming of the Mapping Class Group</em>.
              This is the next direction I&apos;m getting ready to explore.
            </p>
            <p>
              I keep a public notebook to make the reasoning explicit. A proof outline,
              a counterexample, or an unfinished question can be a useful page in its own right.
            </p>
            <dl className="about-facts">
              <div>
                <dt>Currently studying</dt>
                <dd>Advanced Calculus</dd>
              </div>
              <div>
                <dt>Preparing for</dt>
                <dd>DRP · Characteristic classes / Taming of the Mapping Class Group</dd>
              </div>
              <div>
                <dt>Working in public</dt>
                <dd><Link href="/notes/">Rick&apos;s Math Note — proofs, problems, and revisions ↗</Link></dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="about-reading">
        <div className="shell about-copy">
          <p className="eyebrow">A place to start</p>
          <h2 id="about-reading">Three pages from the notebook.</h2>
          <p>The best introduction to how I think is a piece of the work itself.</p>
          <RelatedNote noteId="normed-spaces" />
          <RelatedNote noteId="compactness" />
          <RelatedNote noteId="analysis-problems" />
        </div>
      </section>

      <section className="section" aria-labelledby="about-principles">
        <div className="shell about-copy">
          <Reveal>
            <p className="eyebrow">A few working beliefs</p>
            <h2 id="about-principles">Dive deep. Dive strong.</h2>
            <p>
              Depth is not a personality trait; it is a decision to stay with a problem after the
              first elegant answer. I care about the layer underneath: the invariant, the
              counterexample, the failure mode that only appears at the boundary.
            </p>
            <p>
              The same standard applies to systems. A thing should be legible before it is
              impressive; a proof should survive the removal of its decorations; code should be
              quiet enough to hear the idea.
            </p>
            <p>
              I am not interested in cleverness for its own sake. I am interested in the moment when
              a structure becomes inevitable — and in the discipline required to get there.
            </p>
            <blockquote className="about-pullquote">
              The goal is not to look clever. It is to make the structure unavoidable.
            </blockquote>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="about-register">
        <div className="shell about-copy">
          <Reveal>
            <p className="eyebrow">The other register</p>
            <h2 id="about-register">Rigor, and the noise it makes.</h2>
            <p>
              Away from the desk, I play piano, listen to Liszt too loudly, train until the
              room goes quiet, and take unreasonable care over small domestic things — a white
              shirt, a lunch, a good knife. The contrast is not a contradiction. It is the same
              attention, pointed at different scales.
            </p>
            <p>
              I like the cold clarity of a proof and the moment a system finally holds. I also like
              the fact that neither one exempts you from washing your shirt.
            </p>
            <Link href="/contact/" className="text-button">
              Say hello
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
