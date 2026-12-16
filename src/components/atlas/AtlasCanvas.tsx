"use client";

import { useEffect, useRef, useState } from "react";
import type { AtlasBuild } from "./types";

type AtlasCanvasProps = {
  build: AtlasBuild;
  position: [number, number, number];
  label: string;
  fov?: number;
  autoRotateSpeed?: number;
};

type DisposableMaterial = {
  map?: { dispose: () => void } | null;
  emissiveMap?: { dispose: () => void } | null;
  dispose: () => void;
};

export default function AtlasCanvas({
  build,
  position,
  label,
  fov = 38,
  autoRotateSpeed = 0.45,
}: AtlasCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(false);
  const x = position[0];
  const y = position[1];
  const z = position[2];

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (typeof IntersectionObserver === "undefined") {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "280px 0px" },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || !active) return;

    let disposed = false;
    let teardown = () => {};

    (async () => {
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
        renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio || 1));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 120);
        const group = new THREE.Group();
        scene.add(group);

        const envCanvas = document.createElement("canvas");
        envCanvas.width = 1024;
        envCanvas.height = 512;
        const ectx = envCanvas.getContext("2d");
        if (ectx) {
          const base = ectx.createLinearGradient(0, 0, 0, 512);
          base.addColorStop(0, "#111a33");
          base.addColorStop(0.45, "#0d152b");
          base.addColorStop(0.58, "#0a1023");
          base.addColorStop(1, "#201431");
          ectx.fillStyle = base;
          ectx.fillRect(0, 0, 1024, 512);

          const cool = ectx.createRadialGradient(270, 145, 8, 270, 145, 360);
          cool.addColorStop(0, "rgba(166, 232, 255, 0.95)");
          cool.addColorStop(0.34, "rgba(84, 154, 255, 0.34)");
          cool.addColorStop(1, "rgba(0, 0, 0, 0)");
          ectx.fillStyle = cool;
          ectx.fillRect(0, 0, 1024, 512);

          const warm = ectx.createRadialGradient(770, 335, 8, 770, 335, 400);
          warm.addColorStop(0, "rgba(255, 150, 224, 0.8)");
          warm.addColorStop(0.38, "rgba(140, 84, 255, 0.28)");
          warm.addColorStop(1, "rgba(0, 0, 0, 0)");
          ectx.fillStyle = warm;
          ectx.fillRect(0, 0, 1024, 512);
        }

        const envTexture = new THREE.CanvasTexture(envCanvas);
        envTexture.mapping = THREE.EquirectangularReflectionMapping;
        envTexture.colorSpace = THREE.SRGBColorSpace;
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envMap = pmrem.fromEquirectangular(envTexture).texture;
        scene.environment = envMap;
        scene.environmentIntensity = 0.95;
        envTexture.dispose();
        pmrem.dispose();

        const hemi = new THREE.HemisphereLight(0xd8efff, 0x1a0f2c, 0.85);
        scene.add(hemi);
        const key = new THREE.DirectionalLight(0xffffff, 2.35);
        key.position.set(5, 7, 6);
        scene.add(key);
        const cyan = new THREE.PointLight(0x52dcff, 34, 34, 1.8);
        cyan.position.set(-6, 3, 5);
        scene.add(cyan);
        const magenta = new THREE.PointLight(0xff6adc, 26, 34, 1.8);
        magenta.position.set(5, -3, -5);
        scene.add(magenta);

        const controls = new OrbitControls(camera, canvas);
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let reduced = motion.matches;
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.enableDamping = true;
        controls.dampingFactor = 0.075;
        controls.rotateSpeed = 0.55;
        controls.autoRotateSpeed = autoRotateSpeed;
        controls.minPolarAngle = Math.PI * 0.18;
        controls.maxPolarAngle = Math.PI * 0.82;
        controls.target.set(0, 0, 0);
        controls.enabled = !coarse;
        controls.autoRotate = !reduced && !coarse;
        canvas.style.touchAction = "pan-y";

        const initial = stage.getBoundingClientRect();
        const initialAspect = initial.width / Math.max(1, initial.height);
        const fit = initialAspect < 0.9 ? 1.58 : initialAspect < 1.15 ? 1.28 : 1;
        camera.position.set(x, y, z).multiplyScalar(fit);
        controls.update();

        const built = build({
          THREE,
          scene,
          group,
          camera,
          renderer,
          controls,
          reduced,
        });

        let needsRender = true;
        let visible = true;
        let raf = 0;
        let last = performance.now();
        let elapsed = 0;

        const resize = () => {
          const rect = stage.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) return;
          renderer.setSize(rect.width, rect.height, false);
          camera.aspect = rect.width / rect.height;
          camera.updateProjectionMatrix();
          needsRender = true;
        };

        const observer = new ResizeObserver(resize);
        observer.observe(stage);
        resize();

        const intersection = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            visible = entry ? entry.isIntersecting : true;
            if (visible) {
              needsRender = true;
              last = performance.now();
            }
          },
          { rootMargin: "120px 0px" },
        );
        intersection.observe(stage);

        const onMotionChange = () => {
          reduced = motion.matches;
          controls.autoRotate = !reduced && !coarse;
          needsRender = true;
          last = performance.now();
        };
        motion.addEventListener("change", onMotionChange);
        controls.addEventListener("change", () => {
          needsRender = true;
        });

        const render = () => {
          raf = requestAnimationFrame(render);
          const now = performance.now();
          const delta = Math.min(0.05, (now - last) / 1000);
          last = now;
          if (!visible || document.hidden) return;

          if (!reduced) {
            elapsed += delta;
            built.update?.(elapsed, delta);
            controls.update();
            if (coarse) group.rotation.y += delta * 0.065;
            renderer.render(scene, camera);
            needsRender = false;
          } else {
            controls.update();
            if (needsRender) {
              renderer.render(scene, camera);
              needsRender = false;
            }
          }
        };

        render();
        renderer.render(scene, camera);
        if (!disposed) setReady(true);

        teardown = () => {
          cancelAnimationFrame(raf);
          observer.disconnect();
          intersection.disconnect();
          motion.removeEventListener("change", onMotionChange);
          controls.dispose();

          const geometries = new Set<{ dispose: () => void }>();
          const materials = new Set<DisposableMaterial>();
          scene.traverse((object) => {
            const mesh = object as {
              geometry?: { dispose: () => void };
              material?: DisposableMaterial | DisposableMaterial[];
            };
            if (mesh.geometry) geometries.add(mesh.geometry);
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((material) => materials.add(material));
            } else if (mesh.material) {
              materials.add(mesh.material);
            }
          });
          geometries.forEach((geometry) => geometry.dispose());
          materials.forEach((material) => {
            material.map?.dispose();
            material.emissiveMap?.dispose();
            material.dispose();
          });
          envMap.dispose();
          renderer.dispose();
          try {
            renderer.forceContextLoss();
          } catch {
            // The context may already be gone after a tab discard.
          }
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    })();

    return () => {
      disposed = true;
      teardown();
    };
  }, [active, autoRotateSpeed, build, fov, x, y, z]);

  return (
    <div className="atlas-stage" ref={stageRef} data-ready={ready ? "true" : "false"}>
      <canvas ref={canvasRef} role="img" aria-label={label} />
      {failed ? <p className="atlas-fallback">This form needs WebGL.</p> : null}
    </div>
  );
}
