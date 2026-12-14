"use client";

import { useEffect, useRef, useState } from "react";
import { riemannCopy } from "@/content/riemann";

export default function RiemannSurface() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resetRef = useRef<() => void>(() => {});
  const keyRef = useRef<(key: string) => void>(() => {});
  const motionRef = useRef(true);
  const [running, setRunning] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    motionRef.current = running;
  }, [running]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    let disposed = false;
    let stop = () => {};

    void (async () => {
      try {
        const THREE = await import("three");
        const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
        if (disposed) return;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
        const narrow = stage.clientWidth < 560 || stage.clientHeight > stage.clientWidth * 1.15;
        const home = new THREE.Vector3(narrow ? 5.6 : 4.9, narrow ? 3.8 : 3.2, narrow ? 8.8 : 6.7);
        camera.position.copy(home);

        // A small procedural environment gives the surface its glassy, iridescent response.
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envCanvas = document.createElement("canvas");
        envCanvas.width = 1024;
        envCanvas.height = 512;
        const envContext = envCanvas.getContext("2d");
        if (envContext) {
          const base = envContext.createLinearGradient(0, 0, 0, 512);
          base.addColorStop(0, "#1b2445");
          base.addColorStop(0.46, "#0e1730");
          base.addColorStop(0.56, "#0a1020");
          base.addColorStop(1, "#241737");
          envContext.fillStyle = base;
          envContext.fillRect(0, 0, 1024, 512);

          const cool = envContext.createRadialGradient(260, 150, 8, 260, 150, 380);
          cool.addColorStop(0, "rgba(185, 242, 255, 0.98)");
          cool.addColorStop(0.32, "rgba(74, 146, 255, 0.38)");
          cool.addColorStop(1, "rgba(0, 0, 0, 0)");
          envContext.fillStyle = cool;
          envContext.fillRect(0, 0, 1024, 512);

          const warm = envContext.createRadialGradient(780, 340, 8, 780, 340, 410);
          warm.addColorStop(0, "rgba(255, 164, 235, 0.84)");
          warm.addColorStop(0.36, "rgba(139, 87, 255, 0.28)");
          warm.addColorStop(1, "rgba(0, 0, 0, 0)");
          envContext.fillStyle = warm;
          envContext.fillRect(0, 0, 1024, 512);
        }
        const envTexture = new THREE.CanvasTexture(envCanvas);
        envTexture.mapping = THREE.EquirectangularReflectionMapping;
        envTexture.colorSpace = THREE.SRGBColorSpace;
        const envMap = pmrem.fromEquirectangular(envTexture).texture;
        envTexture.dispose();
        pmrem.dispose();
        scene.environment = envMap;
        scene.environmentIntensity = 0.95;

        scene.add(new THREE.AmbientLight(0x5d6c9e, 0.7));
        const coolKey = new THREE.DirectionalLight(0xc5efff, 2.1);
        coolKey.position.set(4.5, 6.5, 5.5);
        scene.add(coolKey);
        const roseKey = new THREE.DirectionalLight(0xffb4ea, 1.45);
        roseKey.position.set(-5, -2, -4);
        scene.add(roseKey);

        const group = new THREE.Group();
        scene.add(group);

        // The sheet: (r, θ) -> (r cos θ, k θ, r sin θ), the helicoid w = log z.
        const turns = 2.5;
        const thetaMin = -Math.PI * turns;
        const thetaMax = Math.PI * turns;
        const rMin = 0.22;
        const rMax = 1.46;
        const yScale = 0.34;
        const rSteps = 18;
        const thetaSteps = 240;
        const surfacePoint = (r: number, theta: number, target = new THREE.Vector3()) =>
          target.set(r * Math.cos(theta), theta * yScale, r * Math.sin(theta));

        const palette = ["#ff8fe4", "#b88cff", "#7098ff", "#45dcff", "#7bffe1"].map(
          (value) => new THREE.Color(value),
        );
        const vertexColor = new THREE.Color();
        const positions: number[] = [];
        const colors: number[] = [];
        const indices: number[] = [];
        for (let ti = 0; ti <= thetaSteps; ti += 1) {
          const theta = thetaMin + ((thetaMax - thetaMin) * ti) / thetaSteps;
          const position = (ti / thetaSteps) * (palette.length - 1);
          const low = Math.floor(position);
          const high = Math.min(palette.length - 1, low + 1);
          vertexColor.copy(palette[low]).lerp(palette[high], position - low);
          for (let ri = 0; ri <= rSteps; ri += 1) {
            const r = rMin + ((rMax - rMin) * ri) / rSteps;
            const point = surfacePoint(r, theta);
            positions.push(point.x, point.y, point.z);
            const shade = 0.62 + (ri / rSteps) * 0.5;
            colors.push(vertexColor.r * shade, vertexColor.g * shade, vertexColor.b * shade);
          }
        }
        for (let ti = 0; ti < thetaSteps; ti += 1) {
          for (let ri = 0; ri < rSteps; ri += 1) {
            const a = ti * (rSteps + 1) + ri;
            const b = a + 1;
            const c = a + rSteps + 1;
            const d = c + 1;
            indices.push(a, c, b, b, c, d);
          }
        }
        const sheetGeometry = new THREE.BufferGeometry();
        sheetGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        sheetGeometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
        sheetGeometry.setIndex(indices);
        sheetGeometry.computeVertexNormals();
        const sheetMaterial = new THREE.MeshPhysicalMaterial({
          vertexColors: true,
          roughness: 0.24,
          metalness: 0.42,
          clearcoat: 0.9,
          clearcoatRoughness: 0.16,
          iridescence: 0.55,
          iridescenceIOR: 1.3,
          iridescenceThicknessRange: [160, 560],
          side: THREE.DoubleSide,
          envMapIntensity: 1.05,
          emissive: new THREE.Color("#050a1c"),
          emissiveIntensity: 0.6,
        });
        const sheet = new THREE.Mesh(sheetGeometry, sheetMaterial);
        group.add(sheet);

        const helixCurve = (radius: number) => {
          const points: InstanceType<typeof THREE.Vector3>[] = [];
          for (let i = 0; i <= 160; i += 1) {
            points.push(surfacePoint(radius, thetaMin + ((thetaMax - thetaMin) * i) / 160));
          }
          return new THREE.CatmullRomCurve3(points, false, "centripetal", 0.5);
        };
        const addRim = (radius: number, color: string, emissive: string, aura: string) => {
          const curve = helixCurve(radius);
          const geometry = new THREE.TubeGeometry(curve, 260, 0.018, 6, false);
          const material = new THREE.MeshStandardMaterial({
            color,
            emissive,
            emissiveIntensity: 1.8,
            roughness: 0.16,
            metalness: 0.72,
            toneMapped: false,
          });
          group.add(new THREE.Mesh(geometry, material));
          const auraGeometry = new THREE.TubeGeometry(curve, 200, 0.07, 6, false);
          const auraMaterial = new THREE.MeshBasicMaterial({
            color: aura,
            transparent: true,
            opacity: 0.1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false,
          });
          group.add(new THREE.Mesh(auraGeometry, auraMaterial));
        };
        addRim(rMax, "#e8fcff", "#7fe9ff", "#5ddcff");
        addRim(rMin, "#fff0ff", "#ff7ade", "#ff7ade");

        // A restrained coordinate mesh keeps the deformation legible.
        const gridPositions: number[] = [];
        const pushSegment = (a: InstanceType<typeof THREE.Vector3>, b: InstanceType<typeof THREE.Vector3>) => {
          gridPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        };
        for (let i = 0; i <= 28; i += 1) {
          const theta = thetaMin + ((thetaMax - thetaMin) * i) / 28;
          pushSegment(surfacePoint(rMin, theta), surfacePoint(rMax, theta));
        }
        for (let j = 0; j <= 9; j += 1) {
          const r = rMin + ((rMax - rMin) * j) / 9;
          let previous = surfacePoint(r, thetaMin);
          for (let k = 1; k <= 200; k += 1) {
            const current = surfacePoint(r, thetaMin + ((thetaMax - thetaMin) * k) / 200);
            pushSegment(previous, current);
            previous = current;
          }
        }
        const gridGeometry = new THREE.BufferGeometry();
        gridGeometry.setAttribute("position", new THREE.Float32BufferAttribute(gridPositions, 3));
        const grid = new THREE.LineSegments(
          gridGeometry,
          new THREE.LineBasicMaterial({
            color: 0xb4ecff,
            transparent: true,
            opacity: 0.23,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false,
          }),
        );
        grid.renderOrder = 2;
        group.add(grid);

        // The axis is exactly the puncture z = 0, a single point from below.
        const axisHeight = (thetaMax - thetaMin) * yScale + 0.7;
        const axis = new THREE.Mesh(
          new THREE.CylinderGeometry(0.006, 0.006, axisHeight, 8),
          new THREE.MeshBasicMaterial({
            color: 0x9ee8ff,
            transparent: true,
            opacity: 0.26,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false,
          }),
        );
        group.add(axis);
        const origin = new THREE.Mesh(
          new THREE.SphereGeometry(0.072, 20, 20),
          new THREE.MeshBasicMaterial({ color: 0xf4fdff, toneMapped: false }),
        );
        group.add(origin);

        // Soft round sprites, used for the tracer and a little suspended dust.
        const glowCanvas = document.createElement("canvas");
        glowCanvas.width = 64;
        glowCanvas.height = 64;
        const glowContext = glowCanvas.getContext("2d");
        if (glowContext) {
          const gradient = glowContext.createRadialGradient(32, 32, 0, 32, 32, 32);
          gradient.addColorStop(0, "rgba(255,255,255,1)");
          gradient.addColorStop(0.24, "rgba(190,239,255,0.72)");
          gradient.addColorStop(0.58, "rgba(100,160,255,0.18)");
          gradient.addColorStop(1, "rgba(0,0,0,0)");
          glowContext.fillStyle = gradient;
          glowContext.fillRect(0, 0, 64, 64);
        }
        const glowTexture = new THREE.CanvasTexture(glowCanvas);

        let seed = 4271;
        const random = () => {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          return seed / 4294967296;
        };
        const dustPositions: number[] = [];
        for (let i = 0; i < 180; i += 1) {
          const angle = random() * Math.PI * 2;
          const radius = 2.1 + random() * 2.9;
          dustPositions.push(
            Math.cos(angle) * radius,
            -3.1 + random() * 6.2,
            Math.sin(angle) * radius,
          );
        }
        const dustGeometry = new THREE.BufferGeometry();
        dustGeometry.setAttribute("position", new THREE.Float32BufferAttribute(dustPositions, 3));
        const dustMaterial = new THREE.PointsMaterial({
          color: 0xa8dfff,
          map: glowTexture,
          size: 0.075,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          toneMapped: false,
        });
        group.add(new THREE.Points(dustGeometry, dustMaterial));

        // Two points on the same vertical line are the same z with logarithms two sheets apart.
        const pairTheta = Math.PI * 0.36;
        const pairA = surfacePoint(1.16, pairTheta);
        const pairB = surfacePoint(1.16, pairTheta + Math.PI * 2);
        const pairLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([pairA, pairB]),
          new THREE.LineBasicMaterial({
            color: 0xd8f5ff,
            transparent: true,
            opacity: 0.36,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            depthTest: false,
            toneMapped: false,
          }),
        );
        pairLine.renderOrder = 3;
        group.add(pairLine);
        const addPairGlow = (point: InstanceType<typeof THREE.Vector3>, color: number) => {
          const node = new THREE.Mesh(
            new THREE.SphereGeometry(0.044, 18, 18),
            new THREE.MeshBasicMaterial({ color, toneMapped: false }),
          );
          node.position.copy(point);
          group.add(node);
          const halo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: glowTexture,
              color,
              transparent: true,
              opacity: 0.7,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              depthTest: false,
              toneMapped: false,
            }),
          );
          halo.position.copy(point);
          halo.scale.setScalar(0.62);
          group.add(halo);
        };
        addPairGlow(pairA, 0x8ff0ff);
        addPairGlow(pairB, 0xff98e8);

        const tracer = new THREE.Mesh(
          new THREE.SphereGeometry(0.036, 18, 18),
          new THREE.MeshBasicMaterial({ color: 0xfbffff, toneMapped: false }),
        );
        group.add(tracer);
        const tracerHalo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTexture,
            color: 0x8fe8ff,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false,
          }),
        );
        tracerHalo.scale.setScalar(0.72);
        group.add(tracerHalo);

        const controls = new OrbitControls(camera, canvas);
        controls.target.set(0, 0, 0);
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.rotateSpeed = 0.55;
        controls.autoRotate = motionRef.current;
        controls.autoRotateSpeed = 0.55;
        controls.minPolarAngle = Math.PI * 0.2;
        controls.maxPolarAngle = Math.PI * 0.82;
        canvas.style.touchAction = "pan-y";
        controls.update();

        const resize = () => {
          const rect = stage.getBoundingClientRect();
          const width = Math.max(1, Math.floor(rect.width));
          const height = Math.max(1, Math.floor(rect.height));
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(stage);
        resize();

        const media = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (media.matches) {
          motionRef.current = false;
          setRunning(false);
          controls.autoRotate = false;
        }
        const onMotionChange = (event: MediaQueryListEvent) => {
          if (!event.matches) return;
          motionRef.current = false;
          setRunning(false);
          controls.autoRotate = false;
        };
        media.addEventListener("change", onMotionChange);

        const visible = { current: true };
        const intersection = new IntersectionObserver((entries) => {
          for (const entry of entries) visible.current = entry.isIntersecting;
        }, { threshold: 0.01 });
        intersection.observe(stage);

        resetRef.current = () => {
          camera.position.copy(home);
          controls.target.set(0, 0, 0);
          controls.update();
        };
        keyRef.current = (key) => {
          const offset = camera.position.clone().sub(controls.target);
          const spherical = new THREE.Spherical().setFromVector3(offset);
          if (key === "ArrowLeft") spherical.theta -= 0.13;
          if (key === "ArrowRight") spherical.theta += 0.13;
          if (key === "ArrowUp") spherical.phi = THREE.MathUtils.clamp(spherical.phi - 0.09, controls.minPolarAngle, controls.maxPolarAngle);
          if (key === "ArrowDown") spherical.phi = THREE.MathUtils.clamp(spherical.phi + 0.09, controls.minPolarAngle, controls.maxPolarAngle);
          offset.setFromSpherical(spherical);
          camera.position.copy(controls.target).add(offset);
          controls.update();
        };

        const clock = new THREE.Clock();
        let elapsed = 0;
        let frame = 0;
        const animate = () => {
          frame = requestAnimationFrame(animate);
          const delta = Math.min(clock.getDelta(), 0.05);
          if (!visible.current || document.hidden) return;
          if (motionRef.current) elapsed += delta;
          controls.autoRotate = motionRef.current;
          controls.update();
          const theta = thetaMin + ((elapsed * 0.27) % 1) * (thetaMax - thetaMin);
          const point = surfacePoint(0.95, theta, tracer.position);
          tracerHalo.position.copy(point);
          renderer.render(scene, camera);
        };

        renderer.render(scene, camera);
        setReady(true);
        animate();

        stop = () => {
          cancelAnimationFrame(frame);
          resizeObserver.disconnect();
          intersection.disconnect();
          media.removeEventListener("change", onMotionChange);
          controls.dispose();
          scene.traverse((object) => {
            const mesh = object as InstanceType<typeof THREE.Mesh>;
            if (mesh.geometry) mesh.geometry.dispose();
            const material = mesh.material as InstanceType<typeof THREE.Material> | InstanceType<typeof THREE.Material>[] | undefined;
            if (Array.isArray(material)) material.forEach((item) => item.dispose());
            else material?.dispose();
          });
          glowTexture.dispose();
          envMap.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          resetRef.current = () => {};
          keyRef.current = () => {};
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    })();

    return () => {
      disposed = true;
      stop();
    };
  }, []);

  return (
    <section className="riemann-surface-section" id="riemann-surface" aria-labelledby="riemann-surface-title">
      <div className="shell">
        <div className="rsp-layout">
          <div className="rsp-copy">
            <p className="eyebrow">Riemann surface · log z</p>
            <h2 id="riemann-surface-title">
              One point.
              <br />
              <em>Every</em> logarithm.
            </h2>
            <p className="rsp-lede">
              The logarithm cannot be single-valued on the punctured plane. Lift it to this surface
              and the obstruction becomes geometry: every turn around <span className="math">z = 0</span>{" "}
              adds <span className="math">2πi</span>, and the surface remembers which sheet you are on.
            </p>
            <p className="rsp-zh">绕原点一周，就多出一层 2πi。多值不是缺陷，是曲面的形状。</p>
            <dl className="rsp-facts">
              <div>
                <dt>Lift</dt>
                <dd>w = ln r + iθ</dd>
              </div>
              <div>
                <dt>One turn</dt>
                <dd>θ ↦ θ + 2π</dd>
              </div>
              <div>
                <dt>Projection</dt>
                <dd>z = r e<sup>iθ</sup></dd>
              </div>
            </dl>
          </div>

          <figure className={`rsp-scene${ready ? " is-ready" : ""}${failed ? " is-failed" : ""}`}>
            <div className="rsp-stage" ref={stageRef}>
              <canvas
                ref={canvasRef}
                className="rsp-canvas"
                tabIndex={0}
                role="img"
                aria-label={riemannCopy.riemannSurfaceAlt}
                onKeyDown={(event) => {
                  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
                  event.preventDefault();
                  keyRef.current(event.key);
                }}
              />
              {!ready && !failed ? <p className="rsp-loading">Threading the sheets…</p> : null}
              {failed ? (
                <p className="rsp-fallback">
                  The surface needs WebGL to appear. It is the helicoid of log z, winding around
                  the puncture at the origin.
                </p>
              ) : null}
              {ready ? (
                <>
                  <div className="rsp-formula" aria-hidden="true">
                    <span>w = log z</span>
                    <small>ln r + iθ</small>
                  </div>
                  <div className="rsp-pair" aria-hidden="true">
                    <span>
                      <i className="rsp-dot rsp-dot-a" />w
                    </span>
                    <span>
                      <i className="rsp-dot rsp-dot-b" />w + 2πi
                    </span>
                    <em>same z</em>
                  </div>
                  <div className="rsp-controls">
                    <button
                      type="button"
                      aria-label={running ? "Pause surface rotation" : "Play surface rotation"}
                      onClick={() => setRunning((value) => !value)}
                    >
                      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        {running ? <path d="M9 5v14m6-14v14" /> : <path d="m9 5 10 7-10 7Z" />}
                      </svg>
                      <span>{running ? "Pause" : "Play"}</span>
                    </button>
                    <button
                      type="button"
                      aria-label="Reset surface view"
                      onClick={() => resetRef.current()}
                    >
                      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 11a8 8 0 1 1 3 7m-3-1v-6h6" />
                      </svg>
                      <span>Reset view</span>
                    </button>
                  </div>
                  <p className="rsp-hint" aria-hidden="true">drag to orbit</p>
                </>
              ) : null}
            </div>
            <figcaption className="sr-only">
              An interactive helicoid representing the Riemann surface of the logarithm. Two
              glowing points vertically aligned on the surface have the same projection z but
              values of log z differing by 2πi.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
