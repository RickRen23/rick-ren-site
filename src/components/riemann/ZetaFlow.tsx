"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { riemannCopy } from "@/content/riemann";
import rawPathData from "@/content/zeta-critical-line.json";

type ZetaPoint = [t: number, re: number, im: number];
const data = rawPathData as { tMax: number; points: ZetaPoint[]; zeros: number[] };
const INITIAL_T = 23.6;
const LOOP_SECONDS = 34;
const TRAIL_SECONDS = 5;
const PARAMETER_SPEED = data.tMax / LOOP_SECONDS;
const TRAIL_SPAN = PARAMETER_SPEED * TRAIL_SECONDS;
const zeros = data.zeros.filter((zero) => zero <= data.tMax);

function nearestPointIndex(t: number) {
  let low = 0;
  let high = data.points.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (data.points[mid][0] < t) low = mid + 1;
    else high = mid;
  }
  return low;
}

export default function ZetaFlow() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const baseRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef(false);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const tRef = useRef(INITIAL_T);
  const hasLoopedRef = useRef(false);
  const [t, setT] = useState(INITIAL_T);
  const [playing, setPlaying] = useState(true);

  const render = useCallback((value: number) => {
    const canvas = canvasRef.current;
    const { width: w, height: h, dpr } = sizeRef.current;
    if (!canvas || !w || !h) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const padding = Math.max(38, Math.min(w, h) * .13);
    const scale = Math.min((w - padding * 2) / 5.1, (h - padding * 2) / 4.15);
    if (scale <= 0) return;
    const originX = w / 2 - .7 * scale;
    const originY = h / 2 + 8;
    const x = (real: number) => originX + real * scale;
    const y = (imag: number) => originY - imag * scale;
    const path = (ctx: CanvasRenderingContext2D, from: number, to: number) => {
      ctx.beginPath();
      for (let index = from; index <= to; index++) {
        const point = data.points[index];
        if (index === from) ctx.moveTo(x(point[1]), y(point[2]));
        else ctx.lineTo(x(point[1]), y(point[2]));
      }
    };

    // Cache only the coordinate field. No full curve or future samples are
    // painted: the animation shows a fading five-second history.
    if (!baseRef.current) {
      const base = document.createElement("canvas");
      base.width = canvas.width;
      base.height = canvas.height;
      const ctx = base.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(166, 212, 224, .055)";
      for (let unit = -3; unit <= 4; unit++) {
        ctx.beginPath();
        ctx.moveTo(x(unit), 70);
        ctx.lineTo(x(unit), h - 80);
        ctx.moveTo(30, y(unit));
        ctx.lineTo(w - 30, y(unit));
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(165, 214, 224, .09)";
      for (const radius of [1, 2, 3]) {
        ctx.beginPath();
        ctx.arc(originX, originY, radius * scale, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(195, 226, 232, .19)";
      ctx.beginPath();
      ctx.moveTo(30, originY);
      ctx.lineTo(w - 30, originY);
      ctx.moveTo(originX, 75);
      ctx.lineTo(originX, h - 85);
      ctx.stroke();
      ctx.fillStyle = "rgba(214, 233, 238, .5)";
      ctx.font = '11px "Instrument Sans Variable", sans-serif';
      ctx.fillText("Re ζ", w - 58, originY + 19);
      ctx.fillText("Im ζ", originX + 10, 94);

      baseRef.current = base;
    }

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, w, h);
    context.drawImage(baseRef.current, 0, 0, w, h);

    const currentIndex = nearestPointIndex(value);
    const current = data.points[currentIndex];
    const currentX = x(current[1]);
    const currentY = y(current[2]);
    context.save();
    context.globalCompositeOperation = "lighter";
    context.lineCap = "round";
    context.lineJoin = "round";
    const drawTrail = (from: number, to: number, cycleOffset: number) => {
      const freshness = (index: number) => Math.max(0, Math.min(1, 1 - (value + cycleOffset - data.points[index][0]) / TRAIL_SPAN));
      const color = (fresh: number, opacity: number) => `rgba(${Math.round(128 + fresh * 58)}, ${Math.round(145 + fresh * 99)}, 255, ${Math.pow(fresh, 1.4) * opacity})`;

      // Broad, low-opacity glow in short batches; the fine line below fades
      // each segment by its age, including where the path doubles back.
      context.globalCompositeOperation = "lighter";
      context.shadowColor = "rgba(132, 192, 255, .55)";
      context.shadowBlur = 16;
      context.lineWidth = 5;
      for (let index = from; index < to; index += 8) {
        const end = Math.min(to, index + 8);
        context.strokeStyle = color(freshness(Math.floor((index + end) / 2)), .23);
        path(context, index, end);
        context.stroke();
      }
      context.shadowBlur = 0;
      context.globalCompositeOperation = "source-over";
      context.lineWidth = 2;
      for (let index = from + 1; index <= to; index++) {
        context.strokeStyle = color(freshness(index), .95);
        path(context, index - 1, index);
        context.stroke();
      }
    };
    drawTrail(nearestPointIndex(Math.max(0, value - TRAIL_SPAN)), currentIndex, 0);
    if (hasLoopedRef.current && value < TRAIL_SPAN) {
      // Retain the end of the preceding cycle briefly, without drawing a
      // spurious segment between t = 40 and t = 0.
      drawTrail(nearestPointIndex(data.tMax + value - TRAIL_SPAN), data.points.length - 1, data.tMax);
    }

    const light = context.createRadialGradient(currentX, currentY, 0, currentX, currentY, 45);
    context.globalCompositeOperation = "lighter";
    light.addColorStop(0, "rgba(187, 241, 255, .4)");
    light.addColorStop(.15, "rgba(129, 195, 255, .18)");
    light.addColorStop(1, "rgba(129, 195, 255, 0)");
    context.fillStyle = light;
    context.beginPath();
    context.arc(currentX, currentY, 45, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f3fcff";
    context.shadowColor = "#9ae7fa";
    context.shadowBlur = 18;
    context.beginPath();
    context.arc(currentX, currentY, 3.2, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;

    const distance = Math.min(...zeros.map((zero) => Math.abs(value - zero)));
    const pulse = Math.exp(-Math.pow(distance / .17, 2));
    context.strokeStyle = `rgba(188, 225, 255, ${.16 + pulse * .65})`;
    context.lineWidth = 1;
    context.beginPath();
    context.arc(originX, originY, 6 + pulse * 33, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "rgba(224, 242, 255, .8)";
    context.beginPath();
    context.arc(originX, originY, 2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }, []);

  const renderRef = useRef(render);
  renderRef.current = render;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { width: rect.width, height: rect.height, dpr };
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      baseRef.current = null;
      renderRef.current(tRef.current);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    const visibilityObserver = new IntersectionObserver(([entry]) => { visibleRef.current = entry.isIntersecting; });
    visibilityObserver.observe(stage);
    return () => { resizeObserver.disconnect(); visibilityObserver.disconnect(); };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { if (preference.matches) setPlaying(false); };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frameId = 0;
    let last = performance.now();
    let lastPaint = last;
    let readoutClock = 0;
    const frame = (now: number) => {
      const delta = Math.min(.05, (now - last) / 1000);
      last = now;
      if (visibleRef.current && !document.hidden) {
        const nextT = tRef.current + delta * PARAMETER_SPEED;
        if (nextT >= data.tMax) hasLoopedRef.current = true;
        tRef.current = nextT % data.tMax;
        if (now - lastPaint >= 1000 / 40) { renderRef.current(tRef.current); lastPaint = now; }
        readoutClock += delta;
        if (readoutClock >= .1) { setT(tRef.current); readoutClock = 0; }
      }
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(frameId);
  }, [playing]);

  const scrub = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(event.target.value);
    setPlaying(false);
    hasLoopedRef.current = false;
    tRef.current = value;
    setT(value);
    renderRef.current(value);
  };

  const toggle = () => {
    if (playing) setT(tRef.current);
    if (!playing && tRef.current >= data.tMax - .01) {
      tRef.current = 0;
      hasLoopedRef.current = false;
      setT(0);
      renderRef.current(0);
    }
    setPlaying((value) => !value);
  };

  return (
    <figure className="zeta-flow">
      <div className="zeta-flow-head">
        <span className="zeta-flow-formula">ζ(½ + it)</span>
        <span className="zeta-flow-readout">t = {t.toFixed(2)}</span>
      </div>
      <div className="zeta-flow-stage" ref={stageRef} onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--zeta-pointer-x", `${event.clientX - rect.left}px`);
        event.currentTarget.style.setProperty("--zeta-pointer-y", `${event.clientY - rect.top}px`);
      }}>
        <canvas ref={canvasRef} className="zeta-flow-canvas" role="img" aria-label={riemannCopy.zetaAlt} />
      </div>
      <div className="zeta-flow-controls">
        <button type="button" className="zeta-flow-play" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
        <input className="zeta-flow-slider" type="range" min={0} max={data.tMax} step={.01} value={t} onChange={scrub} aria-label="Parameter t along the critical line" aria-valuetext={t.toFixed(2)} />
        <span className="zeta-flow-range">0 — {data.tMax}</span>
      </div>
    </figure>
  );
}
