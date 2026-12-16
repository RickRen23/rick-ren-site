import type { AtlasBuildContext } from "../types";

/**
 * Enneper's minimal surface: a saddle that curls back through itself.
 * It is the classic Weierstrass example with no self-imposed symmetry.
 */
export function buildEnneper({ THREE, scene, group }: AtlasBuildContext) {
  const steps = 150;
  const side = steps + 1;
  const extent = 1.78;
  const vertexCount = side * side;
  const rawX = new Float32Array(vertexCount);
  const rawY = new Float32Array(vertexCount);
  const rawZ = new Float32Array(vertexCount);
  let maxRadius = 0;

  for (let i = 0; i < side; i += 1) {
    const u = -extent + (2 * extent * i) / steps;
    for (let j = 0; j < side; j += 1) {
      const v = -extent + (2 * extent * j) / steps;
      const x = u - (u * u * u) / 3 + u * v * v;
      const y = v - (v * v * v) / 3 + v * u * u;
      const z = u * u - v * v;
      const index = i * side + j;
      rawX[index] = x;
      rawY[index] = y;
      rawZ[index] = z;
      maxRadius = Math.max(maxRadius, Math.hypot(x, y, z));
    }
  }

  const scale = 2.35 / maxRadius;
  const x = new Float32Array(vertexCount);
  const y = new Float32Array(vertexCount);
  const z = new Float32Array(vertexCount);
  const positions = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const color = new THREE.Color();

  for (let i = 0; i < side; i += 1) {
    const u = -extent + (2 * extent * i) / steps;
    const un = (u + extent) / (2 * extent);
    for (let j = 0; j < side; j += 1) {
      const v = -extent + (2 * extent * j) / steps;
      const vn = (v + extent) / (2 * extent);
      const index = i * side + j;
      x[index] = rawX[index] * scale;
      y[index] = rawY[index] * scale;
      z[index] = rawZ[index] * scale;
      positions[index * 3] = x[index];
      positions[index * 3 + 1] = y[index];
      positions[index * 3 + 2] = z[index];

      const hue = (0.52 + 0.17 * un + 0.19 * vn + 0.04 * Math.sin(un * 9 + vn * 5)) % 1;
      const light = 0.43 + 0.19 * Math.sin(un * Math.PI) * Math.sin(vn * Math.PI) + 0.07 * vn;
      color.setHSL(hue, 0.73, light);
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
    }
  }

  const indices = new Uint32Array(steps * steps * 6);
  let cursor = 0;
  for (let i = 0; i < steps; i += 1) {
    for (let j = 0; j < steps; j += 1) {
      const p00 = i * side + j;
      const p01 = p00 + 1;
      const p10 = p00 + side;
      const p11 = p10 + 1;
      indices[cursor] = p00;
      indices[cursor + 1] = p10;
      indices[cursor + 2] = p01;
      indices[cursor + 3] = p01;
      indices[cursor + 4] = p10;
      indices[cursor + 5] = p11;
      cursor += 6;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();

  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.64,
    roughness: 0.17,
    clearcoat: 1,
    clearcoatRoughness: 0.11,
    iridescence: 0.86,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [150, 540],
    side: THREE.DoubleSide,
    envMapIntensity: 1.12,
    emissive: new THREE.Color(0x0b0a1d),
    emissiveIntensity: 0.4,
  });
  const surface = new THREE.Mesh(geometry, material);
  surface.frustumCulled = false;
  group.add(surface);

  const linePositions: number[] = [];
  const pushSegment = (a: readonly number[], b: readonly number[]) => {
    linePositions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  };
  const pointAt = (i: number, j: number) => {
    const index = i * side + j;
    return [x[index], y[index], z[index]] as const;
  };
  const lineCount = 34;
  const samples = 100;
  for (let line = 0; line < lineCount; line += 1) {
    const i = Math.round((line / (lineCount - 1)) * steps);
    let previous = pointAt(i, 0);
    for (let s = 1; s <= samples; s += 1) {
      const j = Math.round((s / samples) * steps);
      const current = pointAt(i, j);
      pushSegment(previous, current);
      previous = current;
    }
  }
  for (let line = 0; line < lineCount; line += 1) {
    const j = Math.round((line / (lineCount - 1)) * steps);
    let previous = pointAt(0, j);
    for (let s = 1; s <= samples; s += 1) {
      const i = Math.round((s / samples) * steps);
      const current = pointAt(i, j);
      pushSegment(previous, current);
      previous = current;
    }
  }

  const gridGeometry = new THREE.BufferGeometry();
  gridGeometry.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  const grid = new THREE.LineSegments(
    gridGeometry,
    new THREE.LineBasicMaterial({
      color: 0xc3b4ff,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  group.add(grid);

  const orbitLight = new THREE.PointLight(0xffa36e, 26, 26, 1.8);
  orbitLight.position.set(5, 3, 5);
  scene.add(orbitLight);

  return {
    update(time: number) {
      const breathe = 1 + Math.sin(time * 0.24) * 0.018;
      group.scale.setScalar(breathe);
      group.rotation.z = Math.sin(time * 0.09) * 0.1;
      orbitLight.position.set(
        Math.cos(time * 0.36) * 6,
        3 + Math.sin(time * 0.28) * 2.3,
        Math.sin(time * 0.36) * 6,
      );
    },
  };
}
