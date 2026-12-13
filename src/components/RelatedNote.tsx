import { findNote } from "@/content/notes";
import { ArrowUpRight } from "./Icons";

export default function RelatedNote({ noteId }: { noteId: string }) {
  const note = findNote(noteId);
  if (!note) return null;
  return (
    <aside className="related-note" aria-label="Related notebook entry">
      <div><span className="eyebrow">Related note · {note.course}</span><h3>{note.title}</h3><p>{note.description}</p></div>
      <a className="text-button" href={note.sectionUrl} target="_blank" rel="noreferrer">Read the relevant section <ArrowUpRight width={15} height={15} /></a>
    </aside>
  );
}
