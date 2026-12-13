import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "@/components/Icons";
import { siteConfig } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Find Rick Ren's public mathematics notebook and code. Questions, corrections, and better arguments are welcome.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <>
      <header className="page-hero shell">
        <p className="eyebrow page-kicker">Contact</p>
        <h1 className="page-title">
          Keep the questions <em>open</em>.
        </h1>
        <p className="page-lede">
          Questions, corrections, and better arguments are welcome.
          Here are the places where I&apos;m keeping the work in public.
        </p>
      </header>

      <section className="section" aria-label="Public places to find my work">
        <div className="shell public-links">
          <a className="public-link" href={siteConfig.notebook} target="_blank" rel="noreferrer"><span className="eyebrow">01 · Mathematics</span><h2>Rick&apos;s Math Note <ArrowUpRight width={23} height={23} /></h2><p>Definitions, proofs, and problems. Follow the notebook as the questions change.</p></a>
          <a className="public-link" href={siteConfig.github} target="_blank" rel="noreferrer"><span className="eyebrow">02 · Code</span><h2>GitHub <ArrowUpRight width={23} height={23} /></h2><p>Explore the repositories and the source behind these pages.</p></a>
        </div>
        <div className="shell contact-note"><Link href="/notes/" className="text-button">Start with a page from the notebook <ArrowUpRight width={15} height={15} /></Link></div>
      </section>
    </>
  );
}
