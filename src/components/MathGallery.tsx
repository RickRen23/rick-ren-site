"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/assets";
import type { GalleryVisual } from "@/content/gallery";
import { ArrowLeft, ArrowRight, ArrowUpRight, CloseIcon } from "./Icons";

export default function MathGallery({ visuals }: { visuals: GalleryVisual[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const active = activeIndex === null ? null : visuals[activeIndex];
  const isOpen = activeIndex !== null;

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => { if (dialog.open) dialog.close(); document.body.style.overflow = previousOverflow; };
  }, [isOpen]);

  const close = () => setActiveIndex(null);
  const step = (direction: number) => setActiveIndex((index) => index === null ? null : (index + direction + visuals.length) % visuals.length);

  return (
    <>
      <div className={`math-gallery${visuals.length === 3 ? " math-gallery-featured" : ""}`}>
        {visuals.map((visual, index) => (
          <figure className={`math-visual math-visual-${(index % 6) + 1}`} key={visual.id} id={`visual-${visual.id}`}>
            <button className="math-visual-image" type="button" onClick={() => setActiveIndex(index)} aria-label={`Open visual: ${visual.title}`}>
              <Image src={asset(visual.src)} alt={visual.alt} fill sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 60vw" className="photo-img" />
              <span className="math-visual-open" aria-hidden="true"><ArrowUpRight width={20} height={20} /></span>
            </button>
            <figcaption><span className="math-visual-topic">{visual.topic}</span><h3><button type="button" onClick={() => setActiveIndex(index)}>{visual.title}</button></h3><p>{visual.description}</p><span className="math-visual-credit">{visual.kind === "Blackboard photograph" ? `${visual.credit} · ${visual.license}` : visual.kind}</span></figcaption>
          </figure>
        ))}
      </div>
      <dialog ref={dialogRef} className="lightbox math-lightbox" aria-label="Mathematical image viewer" onClose={close} onCancel={(event) => { event.preventDefault(); close(); }} onClick={(event) => { if (event.target === event.currentTarget) close(); }} onKeyDown={(event) => { if (event.key === "ArrowRight") step(1); if (event.key === "ArrowLeft") step(-1); }}>
        {active ? (
          <div className="lightbox-inner">
            <div className="lightbox-bar"><span>{active.topic} · {active.kind}</span><button type="button" className="icon-button" onClick={close} aria-label="Close visual"><CloseIcon width={20} height={20} /></button></div>
            <div className="lightbox-image"><Image src={asset(active.src)} alt={active.alt} fill sizes="90vw" className="photo-img" /></div>
            <div className="math-lightbox-caption"><div><h2>{active.title}</h2><p>{active.description}</p></div><div className="math-lightbox-provenance"><span>{active.credit} · {active.licenseUrl ? <a href={active.licenseUrl} target="_blank" rel="noreferrer">{active.license}</a> : active.license}</span><a href={active.sourceUrl} target="_blank" rel="noreferrer">{active.sourceLabel} ↗</a>{active.noteId ? <Link href={`/notes/#note-${active.noteId}`} onClick={close}>Related notebook page ↗</Link> : null}</div></div>
            <div className="lightbox-controls"><button type="button" className="icon-button" onClick={() => step(-1)} aria-label="Previous visual"><ArrowLeft width={18} height={18} /></button><span aria-live="polite">{String((activeIndex ?? 0) + 1).padStart(2, "0")} / {String(visuals.length).padStart(2, "0")}</span><button type="button" className="icon-button" onClick={() => step(1)} aria-label="Next visual"><ArrowRight width={18} height={18} /></button></div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
