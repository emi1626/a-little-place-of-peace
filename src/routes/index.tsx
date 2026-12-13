import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { UniverseAwakening } from "@/components/UniverseAwakening";
import { SkyMap } from "@/components/SkyMap";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "This is for u!" },
      { name: "description", content: "Un pequeño lugar en el universo. Explora cada estrella para descubrirlo." },
      { property: "og:title", content: "This is for u!" },
      { property: "og:description", content: "Un pequeño lugar en el universo. Explora cada estrella para descubrirlo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [entered, setEntered] = useState(false);
  if (entered) return <SkyMap />;
  return <UniverseAwakening onSkip={() => setEntered(true)} />;
}
