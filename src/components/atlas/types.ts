import type * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type AtlasBuildContext = {
  THREE: typeof import("three");
  scene: THREE.Scene;
  group: THREE.Group;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  reduced: boolean;
};

export type AtlasBuildResult = {
  update?: (time: number, delta: number) => void;
};

export type AtlasBuild = (context: AtlasBuildContext) => AtlasBuildResult;
