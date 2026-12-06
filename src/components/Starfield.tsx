"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  drift: number;
  phase: number;
};

type Meteor = {
  x: number;
  y: number;
  born: number;
  life: number;
};

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let meteor: Meteor | null = null;
    let nextMeteor = 0;
    let frame = 0;
    let previous = 0;
    let running = true;

    const makeStars = () => {
      const count = Math.min(190, Math.max(70, Math.round((width * height) / 12_000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.25 + 0.25,
        alpha: Math.random() * 0.55 + 0.18,
        drift: Math.random() * 0.015 + 0.003,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeStars();
      if (reduced) draw(0);
    };

    const drawMeteor = (time: number) => {
      if (!meteor) {
        if (time > nextMeteor && !reduced) {
          meteor = {
            x: width * (0.35 + Math.random() * 0.55),
            y: height * (0.08 + Math.random() * 0.3),
            born: time,
            life: 1100,
          };
          nextMeteor = time + 8_000 + Math.random() * 9_000;
        }
        return;
      }

      const progress = (time - meteor.born) / meteor.life;
      if (progress >= 1) {
        meteor = null;
        return;
      }
      const x = meteor.x - progress * 180;
      const y = meteor.y + progress * 100;
      const gradient = context.createLinearGradient(x, y, x + 80, y - 46);
      gradient.addColorStop(0, `rgba(233, 231, 226, ${0.7 * (1 - progress)})`);
      gradient.addColorStop(1, "rgba(233, 231, 226, 0)");
      context.strokeStyle = gradient;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + 80, y - 46);
      context.stroke();
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      for (const star of stars) {
        const twinkle = reduced ? 1 : 0.75 + Math.sin(time * 0.00055 + star.phase) * 0.25;
        context.beginPath();
        context.fillStyle = `rgba(233, 231, 226, ${star.alpha * twinkle})`;
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fill();
        if (!reduced) {
          star.y += star.drift;
          if (star.y > height + 2) star.y = -2;
        }
      }
      drawMeteor(time);
    };

    const tick = (time: number) => {
      if (!running) return;
      if (!previous) previous = time;
      if (time - previous > 34) {
        draw(time);
        previous = time;
      }
      frame = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduced) {
      frame = requestAnimationFrame(tick);
    }

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frame);
      } else if (!reduced) {
        running = true;
        previous = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" aria-hidden="true" />;
}
