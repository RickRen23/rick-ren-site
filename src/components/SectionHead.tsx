import Link from "next/link";
import { ArrowUpRight } from "./Icons";

type Props = {
  eyebrow: string;
  title: string;
  titleId?: string;
  href?: string;
  linkLabel?: string;
  children?: React.ReactNode;
};

export default function SectionHead({ eyebrow, title, titleId, href, linkLabel, children }: Props) {
  return (
    <div className="section-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="section-title" id={titleId}>{title}</h2>
        {children ? <div className="section-intro">{children}</div> : null}
      </div>
      {href && linkLabel ? (
        <Link href={href} className="section-link">
          {linkLabel}
          <ArrowUpRight width={14} height={14} />
        </Link>
      ) : null}
    </div>
  );
}
