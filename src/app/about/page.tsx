import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "Rick Ren — mathematics, logic, AI, and computer engineering. A note on truth, structure, and the long way around.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <>
      <header className="page-hero shell">
        <p className="eyebrow page-kicker">About</p>
        <h1 className="page-title">
          A logician in pursuit of <em>depth</em>.
        </h1>
        <p className="page-lede">
          我是 Rick Ren，一个在数学逻辑与代码之间求真的人。I build quiet interfaces, read too
          much about logic and philosophy, and take the long way around whenever the long way is
          more interesting.
        </p>
      </header>

      <section className="section" aria-labelledby="about-story">
        <div className="shell about-grid">
          <Reveal>
            <div className="about-portrait" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </Reveal>
          <Reveal className="about-copy" delay={80}>
            <p className="eyebrow">The short version</p>
            <h2 id="about-story">Logic is a way of paying attention.</h2>
            <p>
              I&apos;m a math student and a developer who loves the beauty of logic before the
              answer arrives: the deep thinking, the sketches, the wrong turns that turn out to be
              the inspiration.
            </p>
            <p>
              My work lives between mathematics, AI, and computer engineering — enough proof to know
              what is true, enough engineering to know what is buildable, and enough structural
              taste to ask why it should exist at all. I care about quiet software: tools that
              respect attention, load quickly, and do not mistake activity for progress.
            </p>
            <p>
              Somewhere between the theorem and the implementation, I keep a notebook of questions
              that are better than their answers. I return to the same few ideas — necessity,
              invariants, failure modes — until their shape becomes clear.
            </p>
            <dl className="about-facts">
              <div>
                <dt>Based</dt>
                <dd>Somewhere with four seasons</dd>
              </div>
              <div>
                <dt>Working on</dt>
                <dd>Small but useful things — and the large structures that make them necessary.</dd>
              </div>
              <div>
                <dt>Currently reading</dt>
                <dd>Proofs, systems, and the limits of both.</dd>
              </div>
            </dl>
          </Reveal>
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
