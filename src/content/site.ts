export type SocialLink = {
  label: string;
  href: string;
};

export const siteConfig = {
  name: "Rick Ren",
  title: "Rick Ren",
  description: "Notes on mathematics, logic, and the long way around.",
  url: "https://rickren23.github.io/rick-ren-site/",
  email: "hello@rickren.example",
  location: "Somewhere under the same sky",
  nav: [
    { label: "Writing", href: "/writing/" },
    { label: "Photos", href: "/photos/" },
    { label: "About", href: "/about/" },
    { label: "Contact", href: "/contact/" },
  ],
  socials: [] as SocialLink[],
  copyrightYear: 2026,
};
