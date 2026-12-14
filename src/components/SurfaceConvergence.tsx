"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { paintConvergence } from "@/lib/surface-convergence";

const DURATION = 13;

export default function SurfaceConvergence() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);
  const size = useRef({ width: 0, height: 0, ratio: 1 });
  const visible = useRef(false);
  const time = useRef(0);
  const view = useRef({ yaw: 0, tilt: 0 });
  const drag = useRef<{ id: number; x: number; y: number; yaw: number; tilt: number } | null>(null);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(true);

  function syncSlider(value: number) {
    if (!sliderRef.current) return;
    sliderRef.current.value = String(value);
    sliderRef.current.setAttribute("aria-valuetext", value.toFixed(2));
  }

  const paint = useCallback(() => {
    const context = canvasRef.current?.getContext("2d");
    const { width, height, ratio } = size.current;
    if (!context || width <= 0 || height <= 68) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    paintConvergence(context, width, height, time.current / DURATION, view.current);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const respectMotion = () => {
      if (!motion.matches) return;
      time.current = DURATION;
      setPosition(DURATION);
      setPlaying(false);
      syncSlider(DURATION);
      paint();
    };
    const resize = () => {
      const { width, height } = stage.getBoundingClientRect();
      const ratio = Math.min(1.5, window.devicePixelRatio || 1);
      size.current = { width, height, ratio };
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      paint();
    };
    const intersection = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; });
    const dimensions = new ResizeObserver(resize);
    intersection.observe(stage);
    dimensions.observe(stage);
    respectMotion();
    resize();
    motion.addEventListener("change", respectMotion);
    return () => {
      intersection.disconnect();
      dimensions.disconnect();
      motion.removeEventListener("change", respectMotion);
    };
  }, [paint]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    let lastUi = last;
    const animate = (now: number) => {
      const delta = Math.min(.08, (now - last) / 1000);
      last = now;
      if (visible.current && !document.hidden) {
        time.current = Math.min(DURATION, time.current + delta);
        paint();
        if (now - lastUi >= 100) {
          if (sliderRef.current) {
            sliderRef.current.value = String(time.current);
            sliderRef.current.setAttribute("aria-valuetext", time.current.toFixed(2));
          }
          lastUi = now;
        }
        if (time.current >= DURATION) {
          setPosition(DURATION);
          setPlaying(false);
          syncSlider(DURATION);
          return;
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [paint, playing]);

  function seek(value: number) {
    time.current = value;
    setPosition(value);
    syncSlider(value);
    paint();
  }

  function orbit(yaw: number, tilt: number) {
    view.current = { yaw, tilt: Math.max(-.35, Math.min(.62, tilt)) };
    paint();
  }

  const finished = position >= DURATION;
  const action = playing ? "Pause" : finished ? "Replay" : "Play";

  return (
    <section className="surface-section" id="calculus" aria-label="Surface convergence">
      <div className="shell">
        <div className="surface-scene">
          <div className="surface-stage" ref={stageRef}>
            <canvas
              ref={canvasRef}
              role="img"
              tabIndex={0}
              aria-label="Four colored squares rise, curl, and converge into a single surface with two openings. Use the arrow keys to orbit."
              onKeyDown={(event) => {
                const { yaw, tilt } = view.current;
                switch (event.key) {
                  case "ArrowLeft": orbit(yaw - .12, tilt); break;
                  case "ArrowRight": orbit(yaw + .12, tilt); break;
                  case "ArrowUp": orbit(yaw, tilt + .08); break;
                  case "ArrowDown": orbit(yaw, tilt - .08); break;
                  default: return;
                }
                event.preventDefault();
              }}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, ...view.current };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const start = drag.current;
                if (!start || start.id !== event.pointerId) return;
                orbit(start.yaw + (event.clientX - start.x) * .008, start.tilt + (event.clientY - start.y) * .005);
              }}
              onLostPointerCapture={() => { drag.current = null; }}
            />
          </div>
          <div className="surface-controls">
            <button type="button" aria-label={`${action} surface animation`} onClick={() => {
              if (finished) seek(0);
              else if (playing) {
                setPosition(time.current);
                syncSlider(time.current);
              }
              setPlaying(!playing);
            }}>
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                {playing ? <path d="M9 5v14m6-14v14" /> : finished ? <path d="M4 11a8 8 0 1 1 3 7m-3-1v-6h6" /> : <path d="m9 5 10 7-10 7Z" />}
              </svg>
            </button>
            <input ref={sliderRef} type="range" min={0} max={DURATION} step={.01} defaultValue={0} aria-valuetext="0.00" aria-label="Surface animation timeline" onChange={(event) => {
              setPlaying(false);
              seek(Number(event.target.value));
            }} />
          </div>
        </div>
      </div>
    </section>
  );
}
