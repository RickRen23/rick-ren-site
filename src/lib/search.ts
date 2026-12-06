import { photos } from "@/content/photos";
import { getPostMetas } from "@/lib/posts";
import type { SearchItem } from "@/lib/types";

export function getSearchItems(): SearchItem[] {
  const pages: SearchItem[] = [
    {
      title: "Home",
      description: "Rick Ren — notes on mathematics, logic, and the long way around.",
      href: "/",
      type: "page",
    },
    {
      title: "Writing",
      description: "Essays on quiet software, design, and paying attention.",
      href: "/writing/",
      type: "page",
    },
    {
      title: "Photos",
      description: "A small collection of night skies and northern places.",
      href: "/photos/",
      type: "page",
    },
    {
      title: "About",
      description: "Mathematics, logic, AI, and the long way around.",
      href: "/about/",
      type: "page",
    },
    {
      title: "Contact",
      description: "Send a little light.",
      href: "/contact/",
      type: "page",
    },
  ];

  const writing: SearchItem[] = getPostMetas().map((post) => ({
    title: post.title,
    description: post.description,
    href: `/writing/${post.slug}/`,
    type: "writing",
  }));

  const photoItems: SearchItem[] = photos.map((photo) => ({
    title: photo.caption,
    description: `${photo.location} · ${photo.credit} · ${photo.license}`,
    href: "/photos/",
    type: "photo",
  }));

  return [
    ...pages,
    ...writing,
    ...photoItems,
    {
      title: "The Riemann function",
      description: "A parameterized animation of ζ(½ + it) along the critical line.",
      href: "/#riemann",
      type: "riemann",
    },
  ];
}
