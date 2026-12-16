"use client";

import { useEffect, useState } from "react";

const items = [
  { id: "hopf", roman: "I", label: "Hopf fibration" },
  { id: "calabi-yau", roman: "II", label: "Calabi–Yau quintic" },
  { id: "klein", roman: "III", label: "Klein bottle" },
  { id: "enneper", roman: "IV", label: "Enneper surface" },
];

export default function AtlasRail() {
  const [active, setActive] = useState("hopf");

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => Boolean(section));
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="atlas-rail" aria-label="Atlas index">
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          aria-label={item.label}
          aria-current={active === item.id ? "location" : undefined}
        >
          <span>{item.roman}</span>
          <i aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}
