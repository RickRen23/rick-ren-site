"use client";

import { useEffect, useState } from "react";
import { getMoonData, type MoonData } from "@/lib/moon";

export default function MoonPhase() {
  const [moon, setMoon] = useState<MoonData | null>(null);

  useEffect(() => {
    setMoon(getMoonData());
  }, []);

  if (!moon) {
    return (
      <span className="sky-stat">
        <span className="sky-stat-label">Moon</span>
        <span className="sky-stat-value">—</span>
      </span>
    );
  }

  const waxing = moon.age < 29.530588853 / 2;

  return (
    <span className="sky-stat" title={`${moon.phaseName}, ${moon.illumination}% illuminated`}>
      <span className="sky-stat-label">Moon</span>
      <span className="sky-stat-value moon-value">
        <svg viewBox="0 0 20 20" className="moon-glyph" aria-hidden="true">
          <circle cx="10" cy="10" r="7" className="moon-base" />
          <path
            className="moon-lit"
            d={
              waxing
                ? "M10 3a7 7 0 0 1 0 14 7 7 0 0 0 0-14"
                : "M10 3a7 7 0 0 0 0 14 7 7 0 0 1 0-14"
            }
          />
        </svg>
        <span suppressHydrationWarning>{moon.phaseName}</span>
      </span>
    </span>
  );
}
