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
  const readoutRef = useRef<HTMLSpanElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);
  const pointerRafRef = useRef(0);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const visibleRef = useRef(false);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const tRef = useRef(INITIAL_T);
  const hasLoopedRef = useRef(false);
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

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(baseRef.current, 0, 0);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const currentIndex = nearestPointIndex(value);
    const current = data.points[currentIndex];
    const currentX = x(current[1]);
    const currentY = y(current[2]);
    context.save();
    context.globalCompositeOperation = "lighter";
    context.lineCap = "round";
    context.lineJoin = "round";
    context.shadowBlur = 0;
    const drawTrail = (from: number, to: number, cycleOffset: number) => {
      const freshness = (index: number) => Math.max(0, Math.min(1, 1 - (value + cycleOffset - data.points[index][0]) / TRAIL_SPAN));
      const color = (fresh: number, opacity: number) => `rgba(${Math.round(128 + fresh * 58)}, ${Math.round(145 + fresh * 99)}, 255, ${Math.pow(fresh, 1.4) * opacity})`;

      // Stroke the trail in a handful of age batches instead of one path per
      // sample. Three widths fake a soft glow without expensive shadow blurs.
      const total = to - from;
      if (total < 2) return;
      const step = Math.max(1, Math.ceil(total / 14));
      const passes = [
        { width: 9, opacity: .055 },
        { width: 4.5, opacity: .13 },
        { width: 1.8, opacity: .95 },
      ];
      for (const pass of passes) {
        context.lineWidth = pass.width;
        for (let index = from; index < to; index += step) {
          const end = Math.min(to, index + step);
          const fresh = freshness(Math.floor((index + end) / 2));
          context.strokeStyle = color(fresh, pass.opacity);
          path(context, index, end);
          context.stroke();
        }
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
    context.beginPath();
    context.arc(currentX, currentY, 3.2, 0, Math.PI * 2);
    context.fill();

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
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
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
    return () => {
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    };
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
    let lastReadout = last;
    const frame = (now: number) => {
      const delta = Math.min(.05, (now - last) / 1000);
      last = now;
      if (visibleRef.current && !document.hidden) {
        const nextT = tRef.current + delta * PARAMETER_SPEED;
        if (nextT >= data.tMax) hasLoopedRef.current = true;
        tRef.current = nextT % data.tMax;
        renderRef.current(tRef.current);
        if (now - lastReadout >= 100) {
          const next = tRef.current;
          if (readoutRef.current) readoutRef.current.textContent = `t = ${next.toFixed(2)}`;
          if (sliderRef.current) {
            sliderRef.current.value = String(next);
            sliderRef.current.setAttribute("aria-valuetext", next.toFixed(2));
          }
          lastReadout = now;
        }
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
    renderRef.current(value);
    if (readoutRef.current) readoutRef.current.textContent = `t = ${value.toFixed(2)}`;
    if (sliderRef.current) {
      sliderRef.current.setAttribute("aria-valuetext", value.toFixed(2));
    }
  };

  const toggle = () => {
    if (playing) {
      const current = tRef.current;
      if (readoutRef.current) readoutRef.current.textContent = `t = ${current.toFixed(2)}`;
      if (sliderRef.current) {
        sliderRef.current.value = String(current);
        sliderRef.current.setAttribute("aria-valuetext", current.toFixed(2));
      }
    }
    if (!playing && tRef.current >= data.tMax - .01) {
      tRef.current = 0;
      hasLoopedRef.current = false;
      renderRef.current(0);
      if (readoutRef.current) readoutRef.current.textContent = "t = 0.00";
      if (sliderRef.current) {
        sliderRef.current.value = "0";
        sliderRef.current.setAttribute("aria-valuetext", "0.00");
      }
    }
    setPlaying((value) => !value);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (pointerRafRef.current) return;
    pointerRafRef.current = requestAnimationFrame(() => {
      pointerRafRef.current = 0;
      const stage = stageRef.current;
      if (!stage || !pointerRef.current) return;
      stage.style.setProperty("--zeta-pointer-x", `${pointerRef.current.x}px`);
      stage.style.setProperty("--zeta-pointer-y", `${pointerRef.current.y}px`);
    });
  };

  return (
    <figure className="zeta-flow">
      <div className="zeta-flow-head">
        <span className="zeta-flow-formula">ζ(½ + it)</span>
        <span className="zeta-flow-readout" ref={readoutRef}>t = {INITIAL_T.toFixed(2)}</span>
      </div>
      <div className="zeta-flow-stage" ref={stageRef} onPointerMove={handlePointerMove}>
        <canvas ref={canvasRef} className="zeta-flow-canvas" role="img" aria-label={riemannCopy.zetaAlt} />
      </div>
      <div className="zeta-flow-controls">
        <button type="button" className="zeta-flow-play" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
        <input className="zeta-flow-slider" ref={sliderRef} type="range" min={0} max={data.tMax} step={.01} defaultValue={INITIAL_T} onChange={scrub} aria-label="Parameter t along the critical line" aria-valuetext={INITIAL_T.toFixed(2)} />
        <span className="zeta-flow-range">0 — {data.tMax}</span>
      </div>
    </figure>
  );
}
