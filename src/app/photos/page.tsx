import type { Metadata } from "next";
import PhotoGallery from "@/components/PhotoGallery";
import Reveal from "@/components/Reveal";
import { photos } from "@/content/photos";

export const metadata: Metadata = {
  title: "Photos",
  description: "A small collection of night skies, cold water, and northern light.",
  alternates: { canonical: "/photos/" },
};

export default function PhotosPage() {
  return (
    <>
      <header className="page-hero shell">
        <p className="eyebrow page-kicker">Photos</p>
        <h1 className="page-title">
          A small map of the <em>night</em>.
        </h1>
        <p className="page-lede">
          Frames from the edge of the map: aurora, dark water, snow, and the long silence between
          one exposure and the next.
        </p>
        <div className="page-meta">
          <span>{photos.length} frames</span>
          <span aria-hidden="true">·</span>
          <span>Mostly available light</span>
          <span aria-hidden="true">·</span>
          <span>With provenance</span>
        </div>
      </header>

      <section className="section" aria-label="Photograph collection">
        <div className="shell">
          <Reveal>
            <PhotoGallery photos={photos} />
          </Reveal>
          <div className="photos-note">
            <span>
              Photographs from Wikimedia Commons. Each frame keeps its author, license, and source
              in the caption and in CREDITS.md.
            </span>
            <a href="https://commons.wikimedia.org/" target="_blank" rel="noreferrer">
              Wikimedia Commons
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
