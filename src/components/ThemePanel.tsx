"use client";

import { useEffect, useRef, useState } from "react";
import type { ThemeChoice } from "@/lib/types";
import { BlueIcon, CheckIcon, MoonIcon, SunIcon, SystemIcon } from "./Icons";

const choices: { value: ThemeChoice; label: string; icon: typeof MoonIcon }[] = [
  { value: "night", label: "Night", icon: MoonIcon },
  { value: "day", label: "Day", icon: SunIcon },
  { value: "blue", label: "Blue hour", icon: BlueIcon },
  { value: "system", label: "System", icon: SystemIcon },
];

function resolve(choice: ThemeChoice): string {
  if (choice !== "system") return choice;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "day" : "night";
}

function applyTheme(choice: ThemeChoice) {
  document.documentElement.dataset.theme = resolve(choice);
  document.documentElement.dataset.themeChoice = choice;
  try {
    localStorage.setItem("rr-theme", choice);
  } catch {
    // Storage can be unavailable in private contexts. The current theme still applies.
  }
}

export default function ThemePanel() {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<ThemeChoice>("system");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let saved: ThemeChoice = "system";
    try {
      const value = localStorage.getItem("rr-theme");
      if (value === "night" || value === "day" || value === "blue" || value === "system") {
        saved = value;
      }
    } catch {
      // Use the default.
    }
    setChoice(saved);
    document.documentElement.dataset.themeChoice = saved;
    document.documentElement.dataset.theme = resolve(saved);
  }, []);

  useEffect(() => {
    if (choice !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      document.documentElement.dataset.theme = media.matches ? "day" : "night";
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [choice]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const CurrentIcon = choices.find((item) => item.value === choice)?.icon ?? SystemIcon;

  return (
    <div className="theme-panel" ref={wrapperRef}>
      <button
        type="button"
        className="icon-button"
        aria-label="Change color theme"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <CurrentIcon width={17} height={17} />
      </button>
      {open ? (
        <div className="theme-menu" role="menu" aria-label="Color theme">
          <p className="theme-menu-label">Atmosphere</p>
          {choices.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={choice === value}
              className="theme-option"
              onClick={() => {
                applyTheme(value);
                setChoice(value);
                setOpen(false);
              }}
            >
              <Icon width={16} height={16} />
              <span>{label}</span>
              {choice === value ? <CheckIcon className="theme-check" width={14} height={14} /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
