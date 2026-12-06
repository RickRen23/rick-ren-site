import Link from "next/link";
import { ArrowUpRight } from "./Icons";
import LocalClock from "./LocalClock";
import MoonPhase from "./MoonPhase";

export default function Hero() {
  return (
    <section className="hero shell">
      <div className="hero-orbit" aria-hidden="true">
        <span />
        <span />
      </div>

      <p className="eyebrow hero-eyebrow">Mathematics, logic &amp; code</p>

      <h1 className="hero-title">
        Rick <em>Ren</em>
      </h1>

      <p className="hero-chinese">不问如何，先问为何。</p>
      <p className="hero-sub">ask not How, but Why</p>

      <div className="hero-actions">
        <a
          href="https://rickren23.github.io/Rick-s-Math-Note/"
          className="button button-solid"
          target="_blank"
          rel="noreferrer"
        >
          Read the notes
          <ArrowUpRight width={15} height={15} />
        </a>
        <Link href="/about/" className="text-button">
          A little about me
        </Link>
      </div>

      <div className="hero-foot">
        <div className="sky-stats">
          <LocalClock />
          <MoonPhase />
        </div>
        <a href="#riemann" className="hero-scroll">
          <span>Follow the light</span>
          <span className="scroll-line" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
