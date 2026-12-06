"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ZETA_IMAGE, riemannCopy } from "@/content/riemann";
import { asset } from "@/lib/assets";
import rawPathData from "@/content/zeta-critical-line.json";

type ZetaPoint = [t: number, re: number, im: number];

type ZetaPathData = {
  tMax: number;
  points: ZetaPoint[];
  zeros: number[];
};

const data = rawPathData as unknown as ZetaPathData;
const VIEW = 3.3;
const ACCENT = "rgba(214, 223, 205, 0.95)";

function nearestPointIndex(points: ZetaPoint[], t: number): number {
  let low = 0;
  let high = points.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if ((points[mid]?.[0] ?? 0) < t) low = mid + 1;
    else high = mid;
  }
  const before = points[Math.max(0, low - 1)];
  const after = points[low];
  if (!before || !after) return low;
  return Math.abs(before[0] - t) <= Math.abs(after[0] - t) ? low - 1 : low;
}

export default function ZetaFlow() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const tRef = useRef(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);

  const render = useCallback((value: number) => {
    const canvas = canvasRef.current;
    const { width, height, dpr } = sizeRef.current;
    if (!canvas || width === 0 || height === 0) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const w = width / dpr;
    const h = height / dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, w, h);

    const size = Math.min(w, h);
    const padding = Math.max(26, size * 0.07);
    const scale = (size - padding * 2) / (VIEW * 2);
    const centerX = w / 2;
    const centerY = h / 2;
    const pointX = (real: number) => centerX + real * scale;
    const pointY = (imag: number) => centerY - imag * scale;
    const points = data.points;

    context.lineWidth = 1;
    context.strokeStyle = "rgba(236, 233, 227, 0.09)";
    for (let unit = -3; unit <= 3; unit += 1) {
      const x = pointX(unit);
      const y = pointY(unit);
      context.beginPath();
      context.moveTo(x, padding);
      context.lineTo(x, h - padding);
      context.stroke();
      context.beginPath();
      context.moveTo(padding, y);
      context.lineTo(w - padding, y);
      context.stroke();
    }

    context.strokeStyle = "rgba(236, 233, 227, 0.22)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(pointX(0), padding);
    context.lineTo(pointX(0), h - padding);
    context.moveTo(padding, pointY(0));
    context.lineTo(w - padding, pointY(0));
    context.stroke();

    context.fillStyle = "rgba(236, 233, 227, 0.48)";
    context.font = '10px "Instrument Sans", system-ui, sans-serif';
    context.textAlign = "left";
    context.fillText("Re ζ", w - padding - 20, pointY(0) + 16);
    context.fillText("Im ζ", pointX(0) + 9, padding + 12);
    context.fillStyle = "rgba(236, 233, 227, 0.38)";
    context.fillText("0", pointX(0) + 7, pointY(0) + 15);

    // A faint ghost of the entire parameterized curve.
    context.strokeStyle = "rgba(214, 223, 205, 0.16)";
    context.lineWidth = 1;
    context.beginPath();
    points.forEach((point, index) => {
      const x = pointX(point[1]);
      const y = pointY(point[2]);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();

    const currentIndex = nearestPointIndex(points, value);
    const trailStart = Math.max(0, currentIndex - 180);
    const trail = points.slice(trailStart, currentIndex + 1);
    if (trail.length > 1) {
      context.save();
      context.lineCap = "round";
      context.lineJoin = "round";
      context.strokeStyle = "rgba(214, 223, 205, 0.24)";
      context.lineWidth = 7;
      context.shadowColor = "rgba(214, 223, 205, 0.45)";
      context.shadowBlur = 24;
      context.beginPath();
      trail.forEach((point, index) => {
        const x = pointX(point[1]);
        const y = pointY(point[2]);
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.stroke();

      context.strokeStyle = ACCENT;
      context.lineWidth = 1.8;
      context.shadowColor = "rgba(214, 223, 205, 0.9)";
      context.shadowBlur = 12;
      context.beginPath();
      trail.forEach((point, index) => {
        const x = pointX(point[1]);
        const y = pointY(point[2]);
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.stroke();
      context.restore();
    }

    context.save();
    context.strokeStyle = "rgba(214, 223, 205, 0.55)";
    context.fillStyle = "rgba(10, 14, 15, 0.8)";
    context.lineWidth = 1;
    data.zeros.forEach((zero) => {
      const index = nearestPointIndex(points, zero);
      const point = points[index];
      if (!point) return;
      const x = pointX(point[1]);
      const y = pointY(point[2]);
      context.beginPath();
      context.arc(x, y, 4.5, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    });
    context.restore();

    const current = points[currentIndex];
    if (current) {
      const x = pointX(current[1]);
      const y = pointY(current[2]);

      context.save();
      context.strokeStyle = "rgba(214, 223, 205, 0.24)";
      context.setLineDash([3, 5]);
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(centerX, centerY);
      context.lineTo(x, y);
      context.stroke();
      context.restore();

      context.save();
      context.fillStyle = ACCENT;
      context.shadowColor = "rgba(214, 223, 205, 0.95)";
      context.shadowBlur = 26;
      context.beginPath();
      context.arc(x, y, 4.2, 0, Math.PI * 2);
      context.fill();

      context.strokeStyle = "rgba(214, 223, 205, 0.35)";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(x, y, 13 + Math.sin(value * 1.7) * 2, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }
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
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      renderRef.current(tRef.current);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduced) {
      setPlaying(false);
      tRef.current = 20;
      setT(20);
      renderRef.current(20);
    }
  }, [reduced]);

  useEffect(() => {
    if (!playing || reduced) return;

    let animationFrame = 0;
    let last = performance.now();
    let readoutClock = 0;

    const frame = (now: number) => {
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      tRef.current = (tRef.current + delta * (data.tMax / 26)) % data.tMax;
      renderRef.current(tRef.current);
      readoutClock += delta;
      if (readoutClock >= 0.08) {
        setT(tRef.current);
        readoutClock = 0;
      }
      animationFrame = requestAnimationFrame(frame);
    };

    animationFrame = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animationFrame);
  }, [playing, reduced]);

  useEffect(() => {
    if (!playing) renderRef.current(t);
  }, [playing, t]);

  const scrub = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(event.target.value);
    setPlaying(false);
    tRef.current = value;
    setT(value);
    renderRef.current(value);
  };

  const toggle = () => {
    if (!playing && tRef.current >= data.tMax - 0.01) {
      tRef.current = 0;
      setT(0);
    }
    setPlaying((value) => !value);
  };

  return (
    <figure className="zeta-flow">
      <div className="zeta-flow-head">
        <span className="eyebrow">Critical line · parameter t</span>
        <span className="zeta-flow-readout">t = {t.toFixed(2)}</span>
      </div>

      <div
        className="zeta-flow-stage"
        ref={stageRef}
        style={{ backgroundImage: `url(${asset(ZETA_IMAGE)})` }}
      >
        <canvas
          ref={canvasRef}
          className="zeta-flow-canvas"
          role="img"
          aria-label={riemannCopy.zetaAlt}
        />
        <span className="zeta-flow-axis zeta-flow-axis-y" aria-hidden="true">
          Im ζ(½ + it)
        </span>
        <span className="zeta-flow-axis zeta-flow-axis-x" aria-hidden="true">
          Re ζ(½ + it)
        </span>
      </div>

      <div className="zeta-flow-controls">
        <button type="button" className="zeta-flow-play" onClick={toggle}>
          {playing ? "Pause" : "Play"}
        </button>
        <input
          className="zeta-flow-slider"
          type="range"
          min={0}
          max={data.tMax}
          step={0.01}
          value={t}
          onChange={scrub}
          aria-label="Parameter t along the critical line"
        />
        <span className="zeta-flow-range">0 — 40</span>
      </div>

      <figcaption className="zeta-flow-caption">
        {riemannCopy.zetaCaption}
      </figcaption>
    </figure>
  );
}
