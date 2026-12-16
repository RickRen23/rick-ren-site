import type { AtlasBuildContext } from "../types";

/**
 * The Hopf fibration, seen through stereographic projection of S³ into R³.
 * Points on S³ are written as (z1, z2) = (cos η e^{i(t + δ/2)}, sin η e^{i(t − δ/2)}).
 * Projecting from the north pole turns every S¹ fibre into a circle in space.
 */
export function buildHopf({ THREE, group }: AtlasBuildContext) {
  const etas = [0.15, 0.27, 0.39, 0.51, 0.63, 0.75, 0.87, 0.99];
  const fibers = 20;
  const segments = 112;
  const radius = 3.12;

  const raw: { x: number; y: number; z: number }[][] = [];
  let maxRadius = 0;

  for (const eta of etas) {
    for (let f = 0; f < fibers; f += 1) {
      const delta = (f / fibers) * Math.PI * 2;
      const points: { x: number; y: number; z: number }[] = [];
      for (let k = 0; k <= segments; k += 1) {
        const t = (k / segments) * Math.PI * 2;
        const a = t + delta / 2;
        const b = t - delta / 2;
        const x1 = Math.cos(eta) * Math.cos(a);
        const y1 = Math.cos(eta) * Math.sin(a);
        const x2 = Math.sin(eta) * Math.cos(b);
        const y2 = Math.sin(eta) * Math.sin(b);
        const denominator = 1 - y2;
        points.push({
          x: x1 / denominator,
          y: y1 / denominator,
          z: x2 / denominator,
        });
        maxRadius = Math.max(maxRadius, Math.hypot(x1 / denominator, y1 / denominator, x2 / denominator));
      }
      raw.push(points);
    }
  }

  const scale = radius / maxRadius;
  const linePositions: number[] = [];
  const lineColors: number[] = [];
  const pointPositions: number[] = [];
  const pointColors: number[] = [];
  const color = new THREE.Color();

  etas.forEach((eta, etaIndex) => {
    for (let f = 0; f < fibers; f += 1) {
      const fiber = raw[etaIndex * fibers + f];
      const hue = (0.52 + 0.28 * (eta / 1.0) + 0.11 * (f / fibers)) % 1;
      const baseLight = 0.46 + 0.1 * Math.cos((f / fibers) * Math.PI * 2);
      const colors: number[] = [];

      fiber.forEach((point, k) => {
        const wave = Math.sin((k / segments) * Math.PI * 2 + etaIndex * 0.5);
        color.setHSL(hue, 0.72, Math.min(0.78, baseLight + wave * 0.1));
        colors.push(color.r, color.g, color.b);
      });

      for (let k = 0; k < segments; k += 1) {
        const a = fiber[k];
        const b = fiber[k + 1];
        linePositions.push(a.x * scale, a.y * scale, a.z * scale, b.x * scale, b.y * scale, b.z * scale);
        lineColors.push(colors[k * 3], colors[k * 3 + 1], colors[k * 3 + 2]);
        lineColors.push(colors[(k + 1) * 3], colors[(k + 1) * 3 + 1], colors[(k + 1) * 3 + 2]);
      }

      for (let k = 0; k <= segments; k += 8) {
        const point = fiber[k];
        pointPositions.push(point.x * scale, point.y * scale, point.z * scale);
        pointColors.push(colors[k * 3], colors[k * 3 + 1], colors[k * 3 + 2]);
      }
    }
  });

  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 64;
  glowCanvas.height = 64;
  const glowContext = glowCanvas.getContext("2d");
  if (glowContext) {
    const gradient = glowContext.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.22, "rgba(255,255,255,0.9)");
    gradient.addColorStop(0.52, "rgba(255,255,255,0.25)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    glowContext.fillStyle = gradient;
    glowContext.fillRect(0, 0, 64, 64);
  }
  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  lineGeometry.setAttribute("color", new THREE.Float32BufferAttribute(lineColors, 3));
  const lines = new THREE.LineSegments(
    lineGeometry,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  lines.renderOrder = 1;
  group.add(lines);

  const pointGeometry = new THREE.BufferGeometry();
  pointGeometry.setAttribute("position", new THREE.Float32BufferAttribute(pointPositions, 3));
  pointGeometry.setAttribute("color", new THREE.Float32BufferAttribute(pointColors, 3));
  const points = new THREE.Points(
    pointGeometry,
    new THREE.PointsMaterial({
      size: 0.07,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      alphaTest: 0.02,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      toneMapped: false,
    }),
  );
  points.renderOrder = 2;
  group.add(points);

  const halo = new THREE.Points(
    pointGeometry,
    new THREE.PointsMaterial({
      size: 0.22,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.065,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      toneMapped: false,
    }),
  );
  halo.renderOrder = 1;
  group.add(halo);

  let seed = 23871;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const dustPositions: number[] = [];
  for (let i = 0; i < 180; i += 1) {
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    const r = 3.6 + random() * 4.6;
    dustPositions.push(
      Math.sin(phi) * Math.cos(theta) * r,
      Math.cos(phi) * r,
      Math.sin(phi) * Math.sin(theta) * r,
    );
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.Float32BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
      size: 0.055,
      map: glowTexture,
      color: 0xa8c8ff,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      toneMapped: false,
    }),
  );
  group.add(dust);

  return {};
}
