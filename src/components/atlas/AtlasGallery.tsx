"use client";

import AtlasCanvas from "./AtlasCanvas";
import { buildCalabiYau } from "./builders/calabi-yau";
import { buildEnneper } from "./builders/enneper";
import { buildHopf } from "./builders/hopf";
import { buildKlein } from "./builders/klein";

export default function AtlasGallery() {
  return (
    <div className="atlas-gallery">
      <section id="hopf" className="atlas-scene" aria-label="Hopf fibration">
        <AtlasCanvas
          build={buildHopf}
          position={[2.7, 2.3, 10.2]}
          autoRotateSpeed={0.34}
          label="Hopf fibration: nested tori of linked circles under stereographic projection from the three-sphere."
        />
        <p className="atlas-notation">
          <small>Hopf fibration</small>
          <span>S¹ ↪ S³ → S²</span>
        </p>
        <span className="atlas-index" aria-hidden="true">I</span>
      </section>

      <section id="calabi-yau" className="atlas-scene" aria-label="Calabi–Yau quintic">
        <AtlasCanvas
          build={buildCalabiYau}
          position={[0, 2.35, 10.2]}
          autoRotateSpeed={0.32}
          label="A projection of the Fermat quintic slice: twenty-five iridescent branch sheets moving as the projection angle changes."
        />
        <p className="atlas-notation">
          <small>Calabi–Yau quintic</small>
          <span>z₁⁵ − z₂⁵ = 1</span>
        </p>
        <span className="atlas-index" aria-hidden="true">II</span>
      </section>

      <section id="klein" className="atlas-scene" aria-label="Klein bottle">
        <AtlasCanvas
          build={buildKlein}
          position={[0, 3.1, 7.9]}
          autoRotateSpeed={0.36}
          label="The figure-eight immersion of a Klein bottle: a single non-orientable surface bending through itself."
        />
        <p className="atlas-notation">
          <small>Klein bottle</small>
          <span>π₁(K) = ⟨a, b | a b a⁻¹ b⟩</span>
        </p>
        <span className="atlas-index" aria-hidden="true">III</span>
      </section>

      <section id="enneper" className="atlas-scene" aria-label="Enneper surface">
        <AtlasCanvas
          build={buildEnneper}
          position={[0, 2.5, 7.3]}
          autoRotateSpeed={0.33}
          label="Enneper's minimal surface: a self-intersecting saddle with zero mean curvature."
        />
        <p className="atlas-notation">
          <small>Enneper surface</small>
          <span>H = 0</span>
        </p>
        <span className="atlas-index" aria-hidden="true">IV</span>
      </section>
    </div>
  );
}
