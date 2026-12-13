"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SearchItem } from "@/lib/types";
import { SearchIcon } from "./Icons";

type Props = {
  open: boolean;
  items: SearchItem[];
  onDismiss: () => void;
};

const typeLabels: Record<SearchItem["type"], string> = {
  page: "Page",
  writing: "Writing",
  note: "Note",
  visual: "Gallery",
  riemann: "Riemann",
};

export default function SearchDialog({ open, items, onDismiss }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items.slice(0, 9);
    const terms = needle.split(/\s+/);
    return items
      .map((item) => {
        const title = item.title.toLowerCase();
        const haystack = `${title} ${item.description} ${item.keywords ?? ""} ${item.type}`.toLowerCase();
        const matches = terms.every((term) => haystack.includes(term));
        const score = terms.reduce((total, term) => total + (title.includes(term) ? 3 : item.description.toLowerCase().includes(term) ? 2 : 1), 0);
        return { item, matches, score };
      })
      .filter((result) => result.matches)
      .sort((a, b) => b.score - a.score)
      .slice(0, 9)
      .map((result) => result.item);
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      restoreFocusRef.current = document.activeElement as HTMLElement | null;
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) dialog.showModal();
      document.body.style.overflow = "hidden";
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => {
        cancelAnimationFrame(frame);
        document.body.style.overflow = "";
        restoreFocusRef.current?.focus();
      };
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onDismiss();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onDismiss]);

  const close = () => {
    setQuery("");
    onDismiss();
  };

  const go = (item: SearchItem) => {
    close();
    router.push(item.href);
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      className="search-dialog"
      aria-label="Search this site"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
    >
      <div className="search-shell">
        <div className="search-input-row">
          <SearchIcon width={18} height={18} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((index) => (filtered.length ? (index + 1) % filtered.length : 0));
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((index) =>
                  filtered.length ? (index - 1 + filtered.length) % filtered.length : 0,
                );
              }
              if (event.key === "Enter" && filtered[active]) {
                event.preventDefault();
                go(filtered[active]);
              }
              if (event.key === "Escape") {
                event.preventDefault();
                close();
              }
            }}
            placeholder="Search notes, writing, mathematical images…"
            aria-label="Search"
            autoComplete="off"
          />
          <kbd>ESC</kbd>
        </div>

        <div className="search-results" role="listbox" aria-label="Search results">
          {filtered.length ? (
            filtered.map((item, index) => (
              <Link
                key={`${item.type}-${item.href}-${item.title}`}
                href={item.href}
                role="option"
                aria-selected={index === active}
                className={`search-result${index === active ? " is-active" : ""}`}
                onMouseEnter={() => setActive(index)}
                onClick={close}
              >
                <span className="search-result-type">{typeLabels[item.type]}</span>
                <span className="search-result-body">
                  <strong>{item.title}</strong>
                  <span>{item.description}</span>
                </span>
              </Link>
            ))
          ) : (
            <p className="search-empty">Nothing here yet. Try a different word.</p>
          )}
        </div>

        <div className="search-footer">
          <span>↑↓ to move</span>
          <span>↵ to open</span>
          <span>esc to close</span>
        </div>
      </div>
    </dialog>
  );
}
