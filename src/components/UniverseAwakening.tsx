import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import { AWAKENING_REVEAL, awakeningDelay, awakeningStars } from "@/lib/universe-awakening";
import { stellarBreath } from "@/lib/night-sky";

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
    const warm = palette.getPropertyValue("--star-warm").trim();
    const started = gsap.ticker.time;
    let width = 0, height = 0;
    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const [index, star] of stars.entries()) {
        const x = star.x * width, y = star.y * height;
        const light = reduced ? { core: 0.82, halo: 0.68, haloScale: 1 } : stellarBreath(gsap.ticker.time - started, index * 37.3 + 731, star.radius / 1.6);
        const color = index % 7 === 0 ? warm : index % 5 === 0 ? blue : white;
        if (star.radius > 0.95 && star.light > 0) {
          const radius = star.radius * 14 * light.haloScale;
          const halo = context.createRadialGradient(x, y, 0, x, y, radius);
          halo.addColorStop(0, color);
          halo.addColorStop(0.18, blue);
          halo.addColorStop(1, "transparent");
          context.globalAlpha = star.strength * star.light * light.halo * 0.35;
          context.fillStyle = halo;
          context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }
        context.globalAlpha = 0.018 + star.strength * star.light * light.core;
        context.fillStyle = color;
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
      const timeline = gsap.timeline(reduced ? { onUpdate: draw } : {});
      timeline.to(".awakening__star", { opacity: 1, duration: reduced ? 0 : 1.5, ease: "sine.inOut" }, reduced ? 0 : 0.25);
      timeline.to(".awakening__mist", { opacity: 1, duration: reduced ? 0 : 4.5, ease: "sine.inOut" }, reduced ? 0 : 0.8);
      for (const star of stars) {
        timeline.to(star, { light: 1, duration: reduced ? 0 : AWAKENING_REVEAL, ease: "sine.inOut" }, reduced ? 0 : awakeningDelay(star.x, star.y, width, height));
      }
      if (!reduced) {
        gsap.fromTo(".awakening__halo", { scale: 0.94, opacity: 0.65 }, {
          scale: 1.12, opacity: 0.95, duration: 3, delay: 1.4,
          ease: "sine.inOut", repeat: -1, yoyo: true,
        });
        gsap.fromTo(".awakening__core", { opacity: 0.84 }, {
          opacity: 1, duration: 3, delay: 1.4, ease: "sine.inOut", repeat: -1, yoyo: true,
        });
      }
    }, element);
    if (!reduced) gsap.ticker.add(draw);
    return () => { gsap.ticker.remove(draw); animation.revert(); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <main ref={root} className="awakening" aria-label="El universo despierta cuando llegas">
      <svg className="awakening__filter" aria-hidden="true" width="0" height="0">
        <filter id="awakening-mist"><feTurbulence type="fractalNoise" baseFrequency=".012 .025" numOctaves="3" seed="17" /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncA type="linear" slope=".065" /></feComponentTransfer></filter>
      </svg>
      <div className="awakening__mist" aria-hidden="true" />
      <canvas ref={canvas} className="awakening__sky" aria-hidden="true" />
      <div className="awakening__star" aria-hidden="true">
        <span className="awakening__halo" /><span className="awakening__corona" /><span className="awakening__core" />
      </div>
      <Button variant="ghost" onClick={onSkip} className="awakening__skip">Saltar</Button>
    </main>
  );
}