export type SocialLink = {
  label: string;
  href: string;
};

export const siteConfig = {
  name: "Rick Ren",
  title: "Rick Ren",
  description: "Notes on mathematics, logic, and the long way around.",
  url: "https://rickren23.github.io/rick-ren-site/",
  github: "https://github.com/rickren23",
  notebook: "https://rickren23.github.io/Rick-s-Math-Note/",
  location: "Somewhere under the same sky",
  nav: [
    { label: "Notes", href: "/notes/" },
    { label: "Writing", href: "/writing/" },
    { label: "Gallery", href: "/gallery/" },
    { label: "Atlas", href: "/atlas/" },
    { label: "About", href: "/about/" },
    { label: "Contact", href: "/contact/" },
  ],
  socials: [] as SocialLink[],
  copyrightYear: 2026,
};
