type Point = { x: number; y: number; z: number };
type ScreenPoint = { x: number; y: number; depth: number };
type View = { yaw: number; tilt: number };
type Tile = { x: number; z: number; hue: number; lift: number };

const TILES: Tile[] = [
  { x: -1, z: -1, hue: 190, lift: .3 },
  { x: 1, z: -1, hue: 278, lift: 1.35 },
  { x: 1, z: 1, hue: 334, lift: -.7 },
  { x: -1, z: 1, hue: 36, lift: -1.35 },
];
const HALF_TILE = 1.27;
const LOBE_CENTER = 1.22;
const HULL_RADIUS = 1.16;
const HOLE_RADIUS = .67;
const TAU = 2 * Math.PI;
const SECTORS = 28;
const BANDS = 6;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;

function ease(a: number, b: number, t: number) {
  const f = clamp((t - a) / (b - a));
  return f * f * (3 - 2 * f);
}

function stackHeight(t: number) {
  return ease(.36, .56, t) * (1 - ease(.64, .9, t));
}

function rayLimit(c: number, s: number, center: number, width: number) {
  const xLimit = c < 0 ? -center / c : Number.POSITIVE_INFINITY;
  return Math.min(xLimit, width / Math.abs(s));
}

// Include the rays through both sets of corners so the two half meshes agree
// exactly on their common seam, at the square and at the finished capsule.
const cornerAngles = [
  Math.atan2(HALF_TILE, HALF_TILE / 2),
  Math.atan2(HALF_TILE, -HALF_TILE / 2),
  Math.atan2(HULL_RADIUS, -LOBE_CENTER),
];
const baseAngles = [
  ...Array.from({ length: SECTORS + 1 }, (_, i) => i * TAU / SECTORS),
  ...cornerAngles.flatMap((a) => [a, TAU - a]),
];
const radial = Array.from({ length: BANDS + 1 }, (_, i) => .5 - .5 * Math.cos(Math.PI * i / BANDS));

// The final footprint is a capsule with two circular holes. The two sides
// meet on its three rims. The left and right charts share the central seam.
export function surfacePoint(side: number, c: number, s: number, r: number, sheet: number, shaping: number): Point {
  const flatCenter = HALF_TILE / 2;
  const center = mix(flatCenter, LOBE_CENTER, shaping);
  const height = mix(HALF_TILE, HULL_RADIUS, shaping);
  const ray = c >= 0 ? mix(Math.min(flatCenter / c, HALF_TILE / Math.abs(s)), HULL_RADIUS, shaping) : rayLimit(c, s, center, height);
  const hole = HOLE_RADIUS * shaping;
  const radius = mix(hole, ray, r);
  const x = side * (center + c * radius);
  const z = s * radius;
  const hullDistance = c >= 0 ? ray - radius : height - Math.abs(z);
  const holeDistance = radius - hole;
  const distance = Math.max(0, Math.min(hullDistance, holeDistance));
  const rounded = Math.sqrt(Math.max(0, 1 - (1 - clamp(distance / .41)) ** 3));
  const sheetY = sheet * .46 * rounded * shaping;
  const twist = .5 * Math.tanh(x * .85) * shaping;
  const width = z * (1 - .25 * Math.exp(-x * x / .7) * shaping);
  return {
    x,
    y: sheetY * Math.cos(twist) - width * Math.sin(twist) + .27 * Math.sin(x * 1.1) * shaping,
    z: sheetY * Math.sin(twist) + width * Math.cos(twist),
  };
}

function tileMotion(tile: Tile, t: number) {
  const curl = ease(.055, .3, t) * (1 - ease(.43, .84, t));
  const travel = ease(.21, .88, t);
  const loft = ease(.045, .42, t) * (1 - ease(.46, .88, t));
  const spacing = tile.lift * stackHeight(t);
  const ox = tile.x * HALF_TILE * (1 - travel + .26 * loft);
  const oz = tile.z * HALF_TILE * (1 - travel + .13 * loft);
  const slope = .45 * curl;
  return (point: Point): Point => {
    const across = (tile.x * point.x + tile.z * point.z) * Math.SQRT1_2;
    const along = (-tile.z * point.x + tile.x * point.z) * Math.SQRT1_2;
    const angle = across * .88 * curl;
    const bent = curl ? Math.sin(angle) / (.88 * curl) : across;
    const risen = curl ? 2 * Math.sin(angle / 2) ** 2 / (.88 * curl) : 0;
    const lean = bent * Math.cos(slope) - risen * Math.sin(slope);
    return {
      x: ox + (tile.x * lean - tile.z * along) * Math.SQRT1_2,
      y: point.y + 1.48 * loft + spacing + risen * Math.cos(slope) + bent * Math.sin(slope),
      z: oz + (tile.z * lean + tile.x * along) * Math.SQRT1_2,
    };
  };
}

type Face = {
  a: ScreenPoint;
  b: ScreenPoint;
  c: ScreenPoint;
  d: ScreenPoint;
  depth: number;
  hue: number;
  opacity: number;
};

type GridBatch = {
  hue: number;
  opacity: number;
  spokes: Path2D;
  bands: Path2D;
  rim: Path2D;
};

export function paintConvergence(ctx: CanvasRenderingContext2D, width: number, height: number, t: number, view: View) {
  const shaping = ease(.33, .87, t);
  const center = mix(HALF_TILE / 2, LOBE_CENTER, shaping);
  const hullHeight = mix(HALF_TILE, HULL_RADIUS, shaping);
  const seamAngle = Math.atan2(hullHeight, -center);
  const angles = [...new Set([...baseAngles, seamAngle, TAU - seamAngle])]
    .sort((a, b) => a - b).map((angle) => ({ c: Math.cos(angle), s: Math.sin(angle), angle }));
  const collect = ease(.65, .94, t);
  const orbit = ease(.78, 1, t);
  const closing = ease(.81, .9, t) * (1 - ease(.91, .99, t));
  const unfolding = ease(.05, .34, t) * (1 - ease(.45, .84, t));
  const yaw = -.36 + .4 * shaping + .47 * orbit + view.yaw;
  const tilt = .85 + .13 * shaping + view.tilt;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
  const stack = stackHeight(t);
  const scale = Math.min(width / (7.65 + 1.4 * unfolding - 1.55 * collect), (height - 70) / (5.95 + 1.3 * unfolding + .58 * stack - 1.35 * collect));
  const centerY = (height - 55) * .5 + 29 * unfolding + height * .085 * stack;

  function project(point: Point): ScreenPoint {
    const x = cy * point.x - sy * point.z;
    const z = sy * point.x + cy * point.z;
    const depth = st * point.y + ct * z;
    const y = ct * point.y - st * z;
    const perspective = 19 / (19 - depth);
    return { x: width * .5 + x * scale * perspective, y: centerY - y * scale * perspective, depth };
  }

  function line(a: ScreenPoint, b: ScreenPoint) {
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }

  ctx.clearRect(0, 0, width, height);
  const bloom = ctx.createRadialGradient(width * .49, centerY, 0, width * .49, centerY, Math.min(width, height) * .72);
  bloom.addColorStop(0, `rgba(107, 70, 174, ${.24 + .17 * closing})`);
  bloom.addColorStop(.56, "rgba(35, 75, 135, .13)");
  bloom.addColorStop(1, "rgba(8, 11, 22, 0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 89; i++) {
    const x = (i * .6180339887 % 1) * width;
    const y = (i * .4142135623 % 1) * height;
    ctx.fillStyle = `rgba(198, 218, 255, ${.055 + i % 9 * .031})`;
    const size = i % 13 === 0 ? 1.6 : .8;
    ctx.fillRect(x, y, size, size);
  }

  const planeAlpha = 1 - ease(.18, .57, t);
  if (planeAlpha > 0) {
    const extent = HALF_TILE * 3.5;
    for (let i = -21; i <= 21; i++) {
      const offset = i * extent / 21;
      const major = i % 6 === 0;
      ctx.beginPath();
      line(project({ x: -extent, y: -.06, z: offset }), project({ x: extent, y: -.06, z: offset }));
      line(project({ x: offset, y: -.06, z: -extent }), project({ x: offset, y: -.06, z: extent }));
      ctx.strokeStyle = `rgba(129, 174, 242, ${planeAlpha * (major ? .35 : .125)})`;
      ctx.lineWidth = major ? 1.15 : .6;
      ctx.stroke();
    }
  }

  const faces: Face[] = [];
  const grids: GridBatch[] = [];
  const boundaryRays = angles.length - 1;
  for (const [index, tile] of TILES.entries()) {
    const opacity = index === 0 ? .91 + .09 * collect : .91 * (1 - ease(.55, .89, t));
    if (opacity <= .015) continue;
    const move = tileMotion(tile, t);
    // The surviving tile keeps both sheets for its final, thick capsule.
    // The three fading tiles use one sheet: their lower copy is almost
    // entirely hidden from above, so drawing it only doubles the work.
    const sheets = shaping > 0 && index === 0 ? [-1, 1] : [1];
    for (const side of [-1, 1]) {
      for (const sheet of sheets) {
        const points = angles.map(({ c, s }) => radial.map((r) => surfacePoint(side, c, s, r, sheet, shaping)));
        const vertices = points.map((ray) => ray.map((point) => project(move(point))));
        const grid: GridBatch = {
          hue: tile.hue,
          opacity,
          spokes: new Path2D(),
          bands: new Path2D(),
          rim: new Path2D(),
        };
        grids.push(grid);
        for (let u = 0; u < boundaryRays; u++) {
          const { angle, c, s } = angles[u];
          const tileHue = tile.hue + 13 * Math.sin(angle);
          const onSeam = c < 0 && -center / c < hullHeight / Math.abs(s);
          for (let v = 0; v < BANDS; v++) {
            const [a, b, c, d] = [vertices[u][v], vertices[u + 1][v], vertices[u + 1][v + 1], vertices[u][v + 1]];
            const source = points[u][v];
            const hue = mix(tileHue, 248 + 24 * source.x + 12 * source.z, collect);
            if (u % 2 === 0) {
              grid.spokes.moveTo(a.x, a.y);
              grid.spokes.lineTo(d.x, d.y);
            }
            if (v % 2 === 0) {
              grid.bands.moveTo(a.x, a.y);
              grid.bands.lineTo(b.x, b.y);
            }
            if (v === BANDS - 1 && !onSeam) {
              grid.rim.moveTo(d.x, d.y);
              grid.rim.lineTo(c.x, c.y);
            }
            faces.push({
              a, b, c, d, depth: (a.depth + b.depth + c.depth + d.depth) * .25,
              hue, opacity,
            });
          }
        }
      }
    }
  }

  faces.sort((a, b) => a.depth - b.depth);
  for (const { a, b, c, d, hue, opacity } of faces) {
    const ax = c.x - a.x, ay = c.y - a.y, az = scale * (c.depth - a.depth);
    const bx = d.x - b.x, by = d.y - b.y, bz = scale * (d.depth - b.depth);
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const norm = Math.hypot(nx, ny, nz);
    if (norm < .001) continue;
    const light = Math.abs((-.43 * nx - .53 * ny + .73 * nz) / norm);
    const sheen = 20 * light ** 7;
    const value = 18 + 28 * light + sheen + closing * 8;
    const color = `hsla(${hue}, ${84 - sheen * 1.1}%, ${value}%, ${opacity})`;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  // One stroke per family instead of one per quad. This keeps the wireframe
  // legible while removing thousands of canvas state changes per frame.
  for (const grid of grids) {
    ctx.strokeStyle = `hsla(${grid.hue + 7}, 90%, 88%, ${grid.opacity * .2})`;
    ctx.lineWidth = .6;
    ctx.stroke(grid.spokes);
    ctx.strokeStyle = `hsla(${grid.hue + 7}, 90%, 88%, ${grid.opacity * .13})`;
    ctx.lineWidth = .5;
    ctx.stroke(grid.bands);
    if (shaping > 0) {
      ctx.strokeStyle = `hsla(${grid.hue + 8}, 95%, 82%, ${shaping * grid.opacity * .42})`;
      ctx.lineWidth = .9;
      ctx.stroke(grid.rim);
    }
  }

  // Let each sheet's original square perimeter remain legible during the lift.
  const squareAlpha = 1 - ease(.24, .58, t);
  if (squareAlpha > 0) {
    for (const tile of TILES) {
      const move = tileMotion(tile, t);
      const light = `hsla(${tile.hue}, 94%, 76%, ${squareAlpha * .86})`;
      ctx.beginPath();
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]];
      for (let side = 0; side < 4; side++) {
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          const x = HALF_TILE * mix(corners[side][0], corners[side + 1][0], u);
          const z = HALF_TILE * mix(corners[side][1], corners[side + 1][1], u);
          const p = project(move({ x, y: .012, z }));
          if (side === 0 && i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
      }
      ctx.strokeStyle = light;
      ctx.lineWidth = 1.6;
      ctx.shadowColor = light;
      ctx.shadowBlur = 17;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }
}
