"use client";

import { useEffect, useState } from "react";

export default function LocalClock() {
  const [time, setTime] = useState("—:—");
  const [zone, setZone] = useState("your local time");

  useEffect(() => {
    const format = () => {
      const now = new Date();
      setTime(
        new Intl.DateTimeFormat(undefined, {
          hour: "2-digit",
          minute: "2-digit",
        }).format(now),
      );
      setZone(Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " "));
    };
    format();
    const interval = window.setInterval(format, 15_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <span className="sky-stat" title={zone}>
      <span className="sky-stat-label">Local time</span>
      <span className="sky-stat-value" suppressHydrationWarning>
        {time}
      </span>
    </span>
  );
}
