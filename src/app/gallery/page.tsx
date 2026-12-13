import type { Metadata } from "next";
import MathGallery from "@/components/MathGallery";
import { gallery } from "@/content/gallery";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Linked circles, knotted curves, strange attractors, and the blackboards where ideas begin. A visual mathematics collection.",
  alternates: { canonical: "/gallery/" },
};

export default function GalleryPage() {
  return (
    <>
      <header className="page-hero shell"><p className="eyebrow page-kicker">Mathematical gallery</p><h1 className="page-title">A feeling for <em>structure</em>.</h1><p className="page-lede">You don&apos;t need to know the mathematics to enjoy the view. A few shapes worth looking at — and the chalkboards where ideas begin.</p><div className="page-meta"><span>Geometry & dynamics</span><span aria-hidden="true">·</span><span>Chalk & thought</span><span aria-hidden="true">·</span><span>Open any image to explore</span></div></header>
      <section className="section" aria-label="Mathematical images and blackboards"><div className="shell"><MathGallery visuals={gallery} /><div className="photos-note"><span>Geometry computed for this site. Blackboard photographs by Roman Mager and David Malone; author, source, and license accompany each image. Photographs are resized and converted to WebP.</span><a href="https://commons.wikimedia.org/" target="_blank" rel="noreferrer">Photography sources ↗</a></div></div></section>
    </>
  );
}
