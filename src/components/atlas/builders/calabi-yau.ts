import type { AtlasBuildContext } from "../types";
import type * as THREE from "three";

function complexPow(re: number, im: number, power: number) {
  const radiusSquared = re * re + im * im;
  if (radiusSquared < 1e-20) return { re: 0, im: 0 };
  const radius = Math.sqrt(radiusSquared);
  const angle = Math.atan2(im, re);
  const rp = Math.pow(radius, power);
  const phi = angle * power;
  return { re: rp * Math.cos(phi), im: rp * Math.sin(phi) };
}

type BranchData = {
  geometry: THREE.BufferGeometry;
  position: THREE.BufferAttribute;
  im1: Float32Array;
  im2: Float32Array;
};

/**
 * A 3D projection of the Fermat quintic slice z₁⁵ − z₂⁵ = 1.
 * The surface is the union of all 25 branch sheets. Changing the projection
 * angle α blends the two imaginary coordinates and makes the sculpture breathe.
 */
export function buildCalabiYau({ THREE, scene, group }: AtlasBuildContext) {
  const degree = 5;
  const subdivisions = 32;
  const side = subdivisions + 1;
  const count = side * side;
  const phases: { re: number; im: number }[] = [];
  for (let k = 0; k < degree; k += 1) {
    const angle = (2 * Math.PI * k) / degree;
    phases.push({ re: Math.cos(angle), im: Math.sin(angle) });
  }

  type RawBranch = {
    k1: number;
    k2: number;
    x: Float32Array;
    y: Float32Array;
    im1: Float32Array;
    im2: Float32Array;
  };
  const rawBranches: RawBranch[] = [];
  let sumX = 0;
  let sumY = 0;
  let sumIm1 = 0;
  let sumIm2 = 0;

  for (let k1 = 0; k1 < degree; k1 += 1) {
    for (let k2 = 0; k2 < degree; k2 += 1) {
      const x = new Float32Array(count);
      const y = new Float32Array(count);
      const im1 = new Float32Array(count);
      const im2 = new Float32Array(count);
      const phase1 = phases[k1];
      const phase2 = phases[k2];

      for (let i = 0; i < side; i += 1) {
        const a = (i / subdivisions) * (Math.PI / 2);
        const coshA = Math.cosh(a);
        const sinhA = Math.sinh(a);
        for (let j = 0; j < side; j += 1) {
          const b = (j / subdivisions - 0.5) * Math.PI;
          const cosB = Math.cos(b);
          const sinB = Math.sin(b);
          const u1Re = coshA * cosB;
          const u1Im = sinhA * sinB;
          const u3Re = sinhA * cosB;
          const u3Im = coshA * sinB;
          const p1 = complexPow(u1Re, u1Im, 2 / degree);
          const p3 = complexPow(u3Re, u3Im, 2 / degree);
          const index = i * side + j;

          const z1Re = p1.re * phase1.re - p1.im * phase1.im;
          const z1Im = p1.re * phase1.im + p1.im * phase1.re;
          const z2Re = p3.re * phase2.re - p3.im * phase2.im;
          const z2Im = p3.re * phase2.im + p3.im * phase2.re;

          x[index] = z1Re;
          y[index] = z2Re;
          im1[index] = z1Im;
          im2[index] = z2Im;
          sumX += z1Re;
          sumY += z2Re;
          sumIm1 += z1Im;
          sumIm2 += z2Im;
        }
      }
      rawBranches.push({ k1, k2, x, y, im1, im2 });
    }
  }

  const meanX = sumX / (count * rawBranches.length);
  const meanY = sumY / (count * rawBranches.length);
  const meanIm1 = sumIm1 / (count * rawBranches.length);
  const meanIm2 = sumIm2 / (count * rawBranches.length);
  let maxAbs = 0;

  for (const branch of rawBranches) {
    for (let i = 0; i < count; i += 1) {
      branch.x[i] -= meanX;
      branch.y[i] -= meanY;
      branch.im1[i] -= meanIm1;
      branch.im2[i] -= meanIm2;
      maxAbs = Math.max(
        maxAbs,
        Math.abs(branch.x[i]),
        Math.abs(branch.y[i]),
        Math.abs(branch.im1[i]),
        Math.abs(branch.im2[i]),
      );
    }
  }

  const scale = 2.15 / maxAbs;
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.48,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
    iridescence: 0.68,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [180, 560],
    side: THREE.DoubleSide,
    envMapIntensity: 1.06,
    emissive: new THREE.Color(0x0a0e22),
    emissiveIntensity: 0.42,
  });

  const indexArray = new Uint32Array((side - 1) * (side - 1) * 6);
  let cursor = 0;
  for (let i = 0; i < side - 1; i += 1) {
    for (let j = 0; j < side - 1; j += 1) {
      const a = i * side + j;
      const b = a + 1;
      const c = a + side;
      const d = c + 1;
      indexArray[cursor] = a;
      indexArray[cursor + 1] = c;
      indexArray[cursor + 2] = b;
      indexArray[cursor + 3] = b;
      indexArray[cursor + 4] = c;
      indexArray[cursor + 5] = d;
      cursor += 6;
    }
  }

  const alphaAt = (time: number) => 0.62 + 0.38 * Math.sin(time * 0.16);
  const initialAlpha = alphaAt(0);
  const initialCos = Math.cos(initialAlpha);
  const initialSin = Math.sin(initialAlpha);
  const branches: BranchData[] = [];
  const color = new THREE.Color();

  for (const branch of rawBranches) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const im1 = new Float32Array(count);
    const im2 = new Float32Array(count);

    for (let i = 0; i < side; i += 1) {
      for (let j = 0; j < side; j += 1) {
        const index = i * side + j;
        const sx = branch.x[index] * scale;
        const sy = branch.y[index] * scale;
        const s1 = branch.im1[index] * scale;
        const s2 = branch.im2[index] * scale;
        im1[index] = s1;
        im2[index] = s2;
        positions[index * 3] = sx;
        positions[index * 3 + 1] = sy;
        positions[index * 3 + 2] = s1 * initialCos + s2 * initialSin;

        const hue =
          (0.54 + 0.34 * (branch.k1 / 4) + 0.14 * (branch.k2 / 4) + 0.04 * (j / subdivisions)) % 1;
        const light = 0.42 + 0.22 * (i / subdivisions) + 0.045 * Math.sin(j * 0.3 + branch.k2);
        color.setHSL(hue, 0.72, light);
        colors[index * 3] = color.r;
        colors[index * 3 + 1] = color.g;
        colors[index * 3 + 2] = color.b;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setIndex(new THREE.BufferAttribute(indexArray, 1));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    group.add(mesh);
    branches.push({
      geometry,
      position: geometry.getAttribute("position") as THREE.BufferAttribute,
      im1,
      im2,
    });
  }

  const orbitLight = new THREE.PointLight(0x8fe8ff, 26, 24, 1.8);
  orbitLight.position.set(5, 2, 4);
  scene.add(orbitLight);

  let lastNormalTime = -1;
  return {
    update(time: number) {
      const alpha = alphaAt(time);
      const cosAlpha = Math.cos(alpha);
      const sinAlpha = Math.sin(alpha);
      const shouldUpdateNormals = time - lastNormalTime > 0.032;
      for (const branch of branches) {
        const positions = branch.position;
        const data = positions.array as Float32Array;
        for (let i = 0; i < count; i += 1) {
          data[i * 3 + 2] = branch.im1[i] * cosAlpha + branch.im2[i] * sinAlpha;
        }
        positions.needsUpdate = true;
        if (shouldUpdateNormals) {
          branch.geometry.computeVertexNormals();
        }
      }
      if (shouldUpdateNormals) lastNormalTime = time;
      orbitLight.position.set(
        Math.cos(time * 0.35) * 5.5,
        2 + Math.sin(time * 0.27) * 2.5,
        Math.sin(time * 0.35) * 5.5,
      );
    },
  };
}
