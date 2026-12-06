"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/assets";
import type { Photo } from "@/lib/types";
import { ArrowLeft, ArrowRight, CloseIcon } from "./Icons";

export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const active = activeIndex === null ? null : photos[activeIndex];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeIndex !== null && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeIndex]);

  const close = () => {
    dialogRef.current?.close();
    setActiveIndex(null);
  };

  const step = (direction: number) => {
    setActiveIndex((index) => {
      if (index === null) return index;
      return (index + direction + photos.length) % photos.length;
    });
  };

  return (
    <>
      <div className="photo-grid">
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            className={`photo-tile photo-tile-${(index % 6) + 1}`}
            onClick={() => setActiveIndex(index)}
            aria-label={`Open photo: ${photo.caption}`}
          >
            <Image
              src={asset(photo.src)}
              alt={photo.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"
              className="photo-img"
            />
            <span className="photo-tile-caption">
              <span>{photo.caption}</span>
              <span>{photo.year}</span>
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label="Photo viewer"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        {active ? (
          <div className="lightbox-inner">
            <div className="lightbox-bar">
              <span>
                {active.caption} · {active.location}
              </span>
              <button type="button" className="icon-button" onClick={close} aria-label="Close photo">
                <CloseIcon width={18} height={18} />
              </button>
            </div>
            <figure>
              <div className="lightbox-image">
                <Image
                  src={asset(active.src)}
                  alt={active.alt}
                  fill
                  sizes="90vw"
                  className="photo-img"
                />
              </div>
              <figcaption>
                <span>{active.caption}</span>
                <span>
                  {active.credit} · {active.license} ·{" "}
                  <a href={active.sourceUrl} target="_blank" rel="noreferrer">
                    source
                  </a>
                </span>
              </figcaption>
            </figure>
            <div className="lightbox-controls">
              <button type="button" className="icon-button" onClick={() => step(-1)} aria-label="Previous photo">
                <ArrowLeft width={18} height={18} />
              </button>
              <span>
                {String((activeIndex ?? 0) + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
              </span>
              <button type="button" className="icon-button" onClick={() => step(1)} aria-label="Next photo">
                <ArrowRight width={18} height={18} />
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
