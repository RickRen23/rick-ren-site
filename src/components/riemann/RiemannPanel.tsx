import ZetaFlow from "./ZetaFlow";

export default function RiemannPanel() {
  return (
    <section className="section riemann-section riemann-immersive" id="riemann" aria-label="Riemann zeta function visualization">
      <div className="shell">
        <ZetaFlow />
      </div>
    </section>
  );
}
