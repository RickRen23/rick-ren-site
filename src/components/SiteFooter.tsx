import Link from "next/link";
import { siteConfig } from "@/content/site";
import { ArrowUpRight, OrbitMark } from "./Icons";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <OrbitMark width={26} height={26} aria-hidden="true" />
          <div>
            <p className="footer-name">{siteConfig.name}</p>
            <p className="footer-note">Keep a little light on.</p>
          </div>
        </div>

        <div className="footer-links">
          {siteConfig.nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          <a href={siteConfig.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>

        <div className="footer-meta">
          <p>Set in Newsreader &amp; Instrument Sans.</p>
          <p>Built with Next.js. No tracking, no noise.</p>
          <p className="footer-copy">
            © {siteConfig.copyrightYear} {siteConfig.name}
          </p>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>{siteConfig.location}</span>
        <a href={siteConfig.notebook} target="_blank" rel="noreferrer">
          Follow the notebook
          <ArrowUpRight width={13} height={13} />
        </a>
      </div>
    </footer>
  );
}
