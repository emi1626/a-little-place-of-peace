import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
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

const lines = ["Respira.", "Aquí no hay prisa.", "Este lugar es tuyo."];

function Index() {
  const [step, setStep] = useState(0);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (entered || step >= lines.length) return;
    const id = setTimeout(() => setStep((s) => s + 1), 1900);
    return () => clearTimeout(id);
  }, [step, entered]);

  if (entered) return <SkyMap />;

  return (
    <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="intro-orbit mb-10" />
      <div className="h-24 md:h-28">
        {step < lines.length ? (
          <p key={step} className="font-display text-4xl animate-rise sm:text-5xl md:text-7xl">{lines[step]}</p>
        ) : (
          <Button variant="ghost" onClick={() => setEntered(true)} className="glass group h-auto gap-3 rounded-full px-7 py-4 text-sm font-medium animate-rise transition-transform hover:scale-[1.03]">
            Entrar a tu refugio <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Button>
        )}
      </div>
      {step < lines.length && (
        <Button variant="ghost" onClick={() => setEntered(true)} className="absolute bottom-28 text-xs uppercase text-muted-foreground hover:text-foreground md:bottom-12">Saltar</Button>
      )}
    </main>
  );
}
