import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import { awakeningDelay, awakeningStars } from "@/lib/universe-awakening";

export function UniverseAwakening({ onSkip }: { onSkip: () => void }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = root.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!element || !surface || !context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = awakeningStars(window.innerWidth < 700 ? 130 : 290);
    const palette = getComputedStyle(element);
    const white = palette.getPropertyValue("--star-white").trim();
    const blue = palette.getPropertyValue("--star-blue").trim();
    let width = 0, height = 0;
    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const star of stars) {
        const x = star.x * width, y = star.y * height;
        if (star.radius > 0.95 && star.light > 0) {
          const radius = star.radius * 9;
          const halo = context.createRadialGradient(x, y, 0, x, y, radius);
          halo.addColorStop(0, blue);
          halo.addColorStop(1, "transparent");
          context.globalAlpha = star.strength * star.light * 0.23;
          context.fillStyle = halo;
          context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }
        context.globalAlpha = 0.025 + star.strength * star.light;
        context.fillStyle = white;
        context.beginPath();
        context.arc(x, y, star.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };
    const resize = () => {
      width = element.clientWidth; height = element.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = width * dpr; surface.height = height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    resize();
    window.addEventListener("resize", resize);
    const animation = gsap.context(() => {
      const timeline = gsap.timeline({ onUpdate: draw });
      timeline.to(".awakening__star", { opacity: 1, duration: reduced ? 0 : 0.85, ease: "sine.out" }, 0.18);
      timeline.to(".awakening__mist", { opacity: 1, duration: reduced ? 0 : 2.8, ease: "sine.inOut" }, 0.5);
      for (const star of stars) {
        timeline.to(star, { light: 1, duration: reduced ? 0 : 0.85, ease: "sine.inOut" }, reduced ? 0 : awakeningDelay(star.x, star.y, width, height));
      }
      if (!reduced) {
        gsap.fromTo(".awakening__halo", { scale: 0.85, opacity: 0.55 }, {
          scale: 1.15, opacity: 0.9, duration: 1.65, delay: 0.9,
          ease: "sine.inOut", repeat: -1, yoyo: true,
        });
        gsap.fromTo(".awakening__core", { opacity: 0.78 }, {
          opacity: 1, duration: 1.65, delay: 0.9, ease: "sine.inOut", repeat: -1, yoyo: true,
        });
      }
    }, element);
    return () => { animation.revert(); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <main ref={root} className="awakening" aria-label="El universo despierta cuando llegas">
      <svg className="awakening__filter" aria-hidden="true" width="0" height="0">
        <filter id="awakening-mist"><feTurbulence type="fractalNoise" baseFrequency=".012 .025" numOctaves="3" seed="17" /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncA type="linear" slope=".065" /></feComponentTransfer></filter>
      </svg>
      <div className="awakening__mist" aria-hidden="true" />
      <canvas ref={canvas} className="awakening__sky" aria-hidden="true" />
      <div className="awakening__star" aria-hidden="true">
        <span className="awakening__halo" /><span className="awakening__core" />
      </div>
      <Button variant="ghost" onClick={onSkip} className="awakening__skip">Saltar</Button>
    </main>
  );
}