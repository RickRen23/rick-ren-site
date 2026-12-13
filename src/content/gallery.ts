export type GalleryVisual = {
  id: string;
  src: string;
  title: string;
  topic: string;
  description: string;
  alt: string;
  kind: "Computed geometry" | "Blackboard photograph";
  credit: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
  sourceLabel: string;
  noteId?: string;
};

export const gallery: GalleryVisual[] = [
  {
    id: "hopf-fibers", src: "/images/gallery/hopf-fibers.webp",
    title: "Everything is linked", topic: "Hopf fibration",
    description: "Each thread is a circle. Any two are linked, yet none of them meet. These are stereographic projections of fibers on the three-sphere — a glimpse of four-dimensional geometry.",
    alt: "Luminous turquoise, violet, and rose circles weaving through one another in a projection of Hopf fibers",
    kind: "Computed geometry", credit: "Computed for this site", license: "Original rendering",
    sourceUrl: "https://en.wikipedia.org/wiki/Hopf_fibration", sourceLabel: "Explore the idea", noteId: "normed-spaces",
  },
  {
    id: "trefoil-knot", src: "/images/gallery/trefoil-knot.webp",
    title: "A loop that remembers", topic: "Trefoil knot",
    description: "Follow one strand and you return to where you began. The simplest nontrivial knot cannot be undone without cutting it. Its apparent crossings are part of the view, not intersections in space.",
    alt: "An iridescent wire mesh tube tied into a trefoil knot against a dark blue field",
    kind: "Computed geometry", credit: "Computed for this site", license: "Original rendering",
    sourceUrl: "https://en.wikipedia.org/wiki/Trefoil_knot", sourceLabel: "Explore the idea", noteId: "normed-spaces",
  },
  {
    id: "chalkboard-formulas", src: "/images/gallery/chalkboard-formulas.webp",
    title: "Before the clean proof", topic: "Chalk & thought",
    description: "Symbols, erasures, and an idea still taking shape. A photographed blackboard by Roman Mager — a small reminder of the physical work behind mathematical writing.",
    alt: "White chalk equations and traces of erased writing on a worn dark blackboard",
    kind: "Blackboard photograph", credit: "Roman Mager", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Formulas_on_an_old_blackboard_(Unsplash).jpg", sourceLabel: "Original photograph",
  },
  {
    id: "lorenz-attractor", src: "/images/gallery/lorenz-attractor.webp",
    title: "Order, without repetition", topic: "Lorenz attractor",
    description: "One trajectory keeps circling two wings without settling into a repeating orbit. A simple system of three equations produces this intricate shape: the familiar silhouette of deterministic chaos.",
    alt: "Thousands of blue and violet trajectories tracing the two butterfly wings of the Lorenz attractor",
    kind: "Computed geometry", credit: "Computed for this site", license: "Original rendering",
    sourceUrl: "https://en.wikipedia.org/wiki/Lorenz_system", sourceLabel: "Explore the idea",
  },
  {
    id: "zeta-domain", src: "/images/zeta-domain.webp",
    title: "A landscape of complex values", topic: "Riemann zeta function",
    description: "A complex number has both size and direction. Domain coloring turns those two quantities into a landscape of color, revealing structure that a real-valued graph cannot show.",
    alt: "A jewel-toned domain coloring of the Riemann zeta function with winding bands around its zeros",
    kind: "Computed geometry", credit: "Computed for this site", license: "Original rendering",
    sourceUrl: "https://en.wikipedia.org/wiki/Domain_coloring", sourceLabel: "Explore the idea",
  },
  {
    id: "chalkboard-cryptography", src: "/images/gallery/chalkboard-cryptography.webp",
    title: "A secret, in plain sight", topic: "Cryptography on a blackboard",
    description: "Alice, Bob, and a conversation about secrets. David Malone's photograph records a blackboard discussion of Diffie–Hellman key exchange and a man-in-the-middle attack at Maynooth University.",
    alt: "A real university chalkboard covered in a hand-written discussion of cryptographic key exchange",
    kind: "Blackboard photograph", credit: "David Malone", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mathematics_(cryptography)_on_a_blackboard.jpg", sourceLabel: "Original photograph",
  },
];
