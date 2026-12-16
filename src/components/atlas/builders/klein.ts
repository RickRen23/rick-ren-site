import type { AtlasBuildContext } from "../types";

/**
 * The figure-eight immersion of a Klein bottle in R³.
 * A single non-orientable surface, bent through itself so it fits in space.
 */
export function buildKlein({ THREE, scene, group }: AtlasBuildContext) {
  const uSteps = 168;
  const vSteps = 148;
  const uSide = uSteps + 1;
  const vSide = vSteps + 1;
  const vertexCount = uSide * vSide;
  const a = 2;
  const rawX = new Float32Array(vertexCount);
  const rawY = new Float32Array(vertexCount);
  const rawZ = new Float32Array(vertexCount);
  let maxRadius = 0;

  for (let i = 0; i < uSide; i += 1) {
    const u = (i / uSteps) * Math.PI * 2;
    const sinU = Math.sin(u);
    const sin2U = Math.sin(2 * u);
    for (let j = 0; j < vSide; j += 1) {
      const v = (j / vSteps) * Math.PI * 2;
      const cosV = Math.cos(v);
      const sinV = Math.sin(v);
      const cosHalf = Math.cos(v / 2);
      const sinHalf = Math.sin(v / 2);
      const r = a + cosHalf * sinU - sinHalf * sin2U;
      const x = r * cosV;
      const y = r * sinV;
      const z = sinHalf * sinU + cosHalf * sin2U;
      const index = i * vSide + j;
      rawX[index] = x;
      rawY[index] = y;
      rawZ[index] = z;
      maxRadius = Math.max(maxRadius, Math.hypot(x, y, z));
    }
  }

  const scale = 2.3 / maxRadius;
  const x = new Float32Array(vertexCount);
  const y = new Float32Array(vertexCount);
  const z = new Float32Array(vertexCount);
  const positions = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const color = new THREE.Color();

  for (let i = 0; i < uSide; i += 1) {
    const u = (i / uSteps) * Math.PI * 2;
    for (let j = 0; j < vSide; j += 1) {
      const v = (j / vSteps) * Math.PI * 2;
      const index = i * vSide + j;
      x[index] = rawX[index] * scale;
      y[index] = rawY[index] * scale;
      z[index] = rawZ[index] * scale;
      positions[index * 3] = x[index];
      positions[index * 3 + 1] = y[index];
      positions[index * 3 + 2] = z[index];

      const hue = (0.54 + 0.27 * (v / (Math.PI * 2)) + 0.045 * Math.sin(u * 2)) % 1;
      const light = 0.43 + 0.19 * (0.5 + 0.5 * Math.sin(u + v * 0.5)) + 0.06 * (z[index] / 2.3);
      color.setHSL(hue, 0.74, light);
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
    }
  }

  const indices = new Uint32Array(uSteps * vSteps * 6);
  let cursor = 0;
  for (let i = 0; i < uSteps; i += 1) {
    for (let j = 0; j < vSteps; j += 1) {
      const p00 = i * vSide + j;
      const p01 = p00 + 1;
      const p10 = p00 + vSide;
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
    metalness: 0.74,
    roughness: 0.15,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    iridescence: 0.9,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [140, 520],
    side: THREE.DoubleSide,
    envMapIntensity: 1.12,
    emissive: new THREE.Color(0x090b1c),
    emissiveIntensity: 0.4,
  });
  const surface = new THREE.Mesh(geometry, material);
  surface.frustumCulled = false;
  group.add(surface);

  const pointAt = (i: number, j: number) => {
    const index = i * vSide + j;
    return [x[index], y[index], z[index]] as const;
  };
  const linePositions: number[] = [];
  const pushSegment = (aPoint: readonly number[], bPoint: readonly number[]) => {
    linePositions.push(aPoint[0], aPoint[1], aPoint[2], bPoint[0], bPoint[1], bPoint[2]);
  };
  const uLines = 40;
  const vLines = 34;
  const samples = 120;
  for (let line = 0; line < uLines; line += 1) {
    const i = Math.round((line / (uLines - 1)) * uSteps);
    let previous = pointAt(i, 0);
    for (let s = 1; s <= samples; s += 1) {
      const j = Math.round((s / samples) * vSteps);
      const current = pointAt(i, j);
      pushSegment(previous, current);
      previous = current;
    }
  }
  for (let line = 0; line < vLines; line += 1) {
    const j = Math.round((line / (vLines - 1)) * vSteps);
    let previous = pointAt(0, j);
    for (let s = 1; s <= samples; s += 1) {
      const i = Math.round((s / samples) * uSteps);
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
      color: 0xa6e8ff,
      transparent: true,
      opacity: 0.17,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  group.add(grid);

  const orbitLight = new THREE.PointLight(0xff82dc, 24, 26, 1.8);
  orbitLight.position.set(-5, 3, 5);
  scene.add(orbitLight);

  return {
    update(time: number) {
      group.rotation.z = Math.sin(time * 0.11) * 0.06;
      orbitLight.position.set(
        Math.cos(time * 0.4) * 6,
        3 + Math.sin(time * 0.31) * 2,
        Math.sin(time * 0.4) * 6,
      );
    },
  };
}
