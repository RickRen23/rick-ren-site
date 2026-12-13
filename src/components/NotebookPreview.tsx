"use client";

import { useEffect, useId, useRef, useState } from "react";
import { notebookNotes, type NotebookNote } from "@/content/notes";
import { ArrowLeft, ArrowRight, ArrowUpRight, CloseIcon } from "./Icons";

function NoteBody({ note }: { note: NotebookNote }) {
  return (
    <div className="notebook-prose">
      {note.blocks.map((block, index) => {
        if (block.kind === "heading") return <h4 key={index}>{block.text}</h4>;
        if (block.kind === "statement") {
          return <blockquote key={index}><span className="notebook-statement-label">{block.label}</span><p>{block.text}</p></blockquote>;
        }
        if (block.kind === "equation") return <p className="notebook-equation" key={index}>{block.text}</p>;
        return <p key={index}>{block.text}</p>;
      })}
    </div>
  );
}

export default function NotebookPreview({
  noteIds,
  initialNoteId,
  id,
}: { noteIds?: string[]; initialNoteId?: string; id?: string }) {
  const notes = noteIds ? noteIds.map((noteId) => notebookNotes.find((note) => note.id === noteId)).filter((note): note is NotebookNote => Boolean(note)) : notebookNotes;
  const [index, setIndex] = useState(() => Math.max(0, notes.findIndex((note) => note.id === initialNoteId)));
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState(0);
  const readerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogId = useId();
  const titleId = useId();
  const note = notes[index] ?? notes[0];

  useEffect(() => {
    const reader = readerRef.current;
    if (!reader) return;
    reader.scrollTop = 0;
    const update = () => {
      const distance = reader.scrollHeight - reader.clientHeight;
      setProgress(distance > 0 ? Math.min(100, reader.scrollTop / distance * 100) : 100);
    };
    update();
    reader.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(reader);
    return () => { reader.removeEventListener("scroll", update); observer.disconnect(); };
  }, [index]);

  useEffect(() => {
    if (!expanded) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [expanded]);

  if (!note) return null;

  return (
    <section className="notebook-preview" id={id} aria-labelledby={titleId}>
      <div className="notebook-topline">
        <span className="eyebrow">From the notebook</span>
        <button type="button" className="notebook-expand" onClick={() => setExpanded(true)} aria-haspopup="dialog" aria-controls={dialogId}>Expand <ArrowUpRight width={15} height={15} /></button>
      </div>
      <div className="notebook-heading" aria-live="polite" aria-atomic="true">
        <h3 id={titleId}>{note.title}</h3>
        <p className="notebook-meta">{note.course} <span aria-hidden="true">·</span> {note.tags[0]} <span aria-hidden="true">·</span> Selected excerpt</p>
      </div>
      <div ref={readerRef} className="notebook-reader" role="region" aria-label={`Preview of ${note.title}`} tabIndex={0}>
        <NoteBody note={note} />
      </div>
      <progress className="notebook-progress" value={progress} max={100} aria-label="Excerpt reading progress" />
      <div className="notebook-bottomline">
        {notes.length > 1 ? (
          <div className="notebook-pagination" aria-label="Choose a notebook excerpt">
            <button type="button" className="icon-button" onClick={() => setIndex((value) => value - 1)} disabled={index === 0} aria-label="Previous note"><ArrowLeft width={17} height={17} /></button>
            <span aria-live="polite">{String(index + 1).padStart(2, "0")} / {String(notes.length).padStart(2, "0")}</span>
            <button type="button" className="icon-button" onClick={() => setIndex((value) => value + 1)} disabled={index === notes.length - 1} aria-label="Next note"><ArrowRight width={17} height={17} /></button>
          </div>
        ) : <span className="notebook-source-label">Rick&apos;s Math Note</span>}
        <a href={note.sectionUrl} className="notebook-source" target="_blank" rel="noreferrer">Read in context <ArrowUpRight width={14} height={14} /></a>
      </div>
      <dialog ref={dialogRef} className="notebook-dialog" id={dialogId} aria-label={`Read ${note.title}`} onClose={() => setExpanded(false)} onCancel={(event) => { event.preventDefault(); setExpanded(false); }} onClick={(event) => { if (event.target === event.currentTarget) setExpanded(false); }}>
        <div className="notebook-dialog-inner">
          <div className="notebook-dialog-header"><span className="eyebrow">{note.course} · Notebook excerpt</span><button className="icon-button" type="button" aria-label="Close note" onClick={() => setExpanded(false)}><CloseIcon width={20} height={20} /></button></div>
          <h2>{note.title}</h2>
          <div className="notebook-dialog-body"><NoteBody note={note} /></div>
          <a href={note.sourceUrl} className="text-button" target="_blank" rel="noreferrer">Continue in the complete notebook <ArrowUpRight width={14} height={14} /></a>
        </div>
      </dialog>
    </section>
  );
}
