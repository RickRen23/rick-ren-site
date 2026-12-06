import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import CopyEmail from "@/components/CopyEmail";
import { siteConfig } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a note to Rick Ren — questions, books, and photographs of the sky are welcome.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <>
      <header className="page-hero shell">
        <p className="eyebrow page-kicker">Contact</p>
        <h1 className="page-title">
          Send a little <em>light</em>.
        </h1>
        <p className="page-lede">
          A question, a correction, a good book, a photograph of the sky where you are — all
          welcome. The inbox is small and slow on purpose.
        </p>
      </header>

      <section className="section" aria-label="Contact form">
        <div className="shell contact-grid">
          <div>
            <p className="eyebrow">Before you write</p>
            <h2 className="contact-lead">
              A small inbox, <em>slowly</em>.
            </h2>
            <p className="contact-copy">
              I read everything and reply when I can. For time-sensitive things, say so in the
              subject line. For everything else, a little patience is part of the medium.
            </p>
            <a className="contact-email" href={`mailto:${siteConfig.email}`}>
              {siteConfig.email}
            </a>
            <CopyEmail email={siteConfig.email} />
            <div className="contact-note">
              <span>
                Prefer email? Write directly. This form opens your mail app with the note
                prefilled — nothing is sent to a server.
              </span>
            </div>
          </div>

          <ContactForm email={siteConfig.email} />
        </div>
      </section>
    </>
  );
}
