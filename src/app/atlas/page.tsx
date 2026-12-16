import type { Metadata } from "next";
import AtlasGallery from "@/components/atlas/AtlasGallery";
import AtlasRail from "@/components/atlas/AtlasRail";

export const metadata: Metadata = {
  title: "Atlas",
  description: "Four forms in motion: the Hopf fibration, a Calabi–Yau quintic slice, the Klein bottle, and Enneper's minimal surface.",
  alternates: { canonical: "/atlas/" },
};

export default function AtlasPage() {
  return (
    <div className="atlas-page">
      <h1 className="sr-only">Atlas</h1>
      <AtlasRail />
      <AtlasGallery />
    </div>
  );
}
