import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Atlas",
  description: "The Atlas now lives on the home page.",
  robots: { index: false, follow: true },
};

export default function AtlasRedirect() {
  return (
    <main style={{ display: "grid", minHeight: "70vh", placeItems: "center" }}>
      <meta httpEquiv="refresh" content="0; url=../#atlas" />
      <p>
        <a href="../#atlas">Atlas has moved to the home page.</a>
      </p>
    </main>
  );
}
