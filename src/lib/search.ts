import { gallery } from "@/content/gallery";
import { notebookNotes } from "@/content/notes";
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
      title: "Gallery",
      description: "Mathematical images, linked circles, strange attractors, and blackboards.",
      href: "/gallery/",
      type: "page",
    },
    {
      title: "Notes",
      description: "Advanced Calculus: selected pages from Rick's working mathematics notebook.",
      href: "/notes/",
      type: "page",
    },
    {
      title: "About",
      description: "Mathematics, logic, AI, and the long way around.",
      keywords: "Advanced Calculus DRP Directed Reading Program characteristic classes Taming of the Mapping Class Group",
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

  const visualItems: SearchItem[] = gallery.map((visual) => ({
    title: visual.title,
    description: `${visual.topic} · ${visual.description}`,
    href: `/gallery/#visual-${visual.id}`,
    keywords: `${visual.kind} ${visual.credit}`,
    type: "visual",
  }));

  const noteItems: SearchItem[] = notebookNotes.map((note) => ({
    title: note.title,
    description: `${note.course} · ${note.description}`,
    href: `/notes/#note-${note.id}`,
    keywords: `${note.tags.join(" ")} ${note.blocks.map((block) => block.text).join(" ")}`,
    type: "note",
  }));

  return [
    ...pages,
    ...writing,
    ...noteItems,
    ...visualItems,
    {
      title: "Surface convergence",
      description: "",
      keywords: "topology geometry genus two double torus two openings colored squares 曲面 拓扑 方格 双孔",
      href: "/#calculus",
      type: "page",
    },
    {
      title: "The Riemann function",
      description: "A parameterized animation of ζ(½ + it) along the critical line.",
      href: "/#riemann",
      type: "riemann",
    },
  ];
}
