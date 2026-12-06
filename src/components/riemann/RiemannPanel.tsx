import { riemannCopy } from "@/content/riemann";
import { ArrowUpRight } from "../Icons";
import ZetaFlow from "./ZetaFlow";

export default function RiemannPanel() {
  return (
    <section className="section riemann-section" id="riemann" aria-labelledby="riemann-title">
      <div className="shell riemann-grid">
        <div className="riemann-copy">
          <p className="eyebrow">{riemannCopy.eyebrow}</p>
          <h2 className="section-title" id="riemann-title">
            {riemannCopy.title}
          </h2>
          <p className="riemann-lede">{riemannCopy.lede}</p>
          <p className="riemann-chinese">{riemannCopy.chinese}</p>

          <dl className="riemann-facts">
            <div>
              <dt>1859</dt>
              <dd>One short paper, eight pages, and a hypothesis that outlived its author.</dd>
            </div>
            <div>
              <dt>½</dt>
              <dd>The critical line. Every nontrivial zero found so far sits exactly on it.</dd>
            </div>
            <div>
              <dt>10¹³</dt>
              <dd>More than ten trillion zeros verified — until Levent published his proof in December 2026.</dd>
            </div>
          </dl>

          <a
            className="text-button"
            href="https://en.wikipedia.org/wiki/Riemann_zeta_function"
            target="_blank"
            rel="noreferrer"
          >
            Read about ζ(s)
            <ArrowUpRight width={14} height={14} />
          </a>
        </div>

        <div className="riemann-panel riemann-panel-flow">
          <ZetaFlow />
        </div>
      </div>
    </section>
  );
}
