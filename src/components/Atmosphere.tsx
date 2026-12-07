import { useEffect, useRef } from "react";
import { useTheme } from "./theme";
import { meteorDecay, meteorVelocity, stardustEmission, stardustOpacity, stellarBreath } from "@/lib/night-sky";

/** Full-screen canvas: steady stars, satellites and meteors (dark) or golden meadow with butterflies, sun & drizzle (light). */
export function Atmosphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0, raf = 0, t = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, last: performance.now() };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let leaveDust: ((x: number, y: number) => void) | null = null;
    const palette = getComputedStyle(document.documentElement);
    const starColor = palette.getPropertyValue("--starlight").trim();
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.last = performance.now();
      leaveDust?.(e.clientX, e.clientY);
    };
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const small = w < 700;

    if (theme === "dark") {
      let shooting: { x: number; y: number; vx: number; vy: number; life: number; decay: number } | null = null;
      let nextMeteor = performance.now() + 2300;
      let fromLeft = Math.random() < 0.5;
      let previous = performance.now();
      let offsetX = 0, offsetY = 0;
      let satellite: { x: number; y: number; vx: number; vy: number; age: number; fadeAt: number } | null = null;
      let nextSatellite = performance.now() + rnd(6000, 11000);
      const tone = (name: string) => palette.getPropertyValue(name).trim() || starColor;
      // Spectral classes weighted roughly like the visible sky: mostly white, a few blue giants and orange/red dwarfs.
      const spectrum = [
        { color: tone("--star-blue"), weight: 0.16 }, { color: tone("--star-white"), weight: 0.38 },
        { color: tone("--star-yellow"), weight: 0.26 }, { color: tone("--star-orange"), weight: 0.14 },
        { color: tone("--star-red"), weight: 0.06 },
      ];
      const pickTone = () => { let r = Math.random(); for (const s of spectrum) { if ((r -= s.weight) <= 0) return s.color; } return spectrum[1]?.color ?? starColor; };
      type Dust = { x: number; y: number; vx: number; vy: number; r: number; life: number; decay: number; strength: number; color: string; glow: boolean };
      const dust: Dust[] = [];
      const dustLimit = small ? 36 : 72;
      const dustTones = [tone("--star-white"), tone("--star-white"), tone("--star-blue"), tone("--star-yellow")];
      let lastDust: { x: number; y: number; time: number } | null = null;
      leaveDust = (x, y) => {
        if (reducedMotion) return;
        const now = performance.now(), previous = lastDust;
        const distance = previous ? Math.hypot(x - previous.x, y - previous.y) : 0;
        const continuous = !!previous && now - previous.time < 160 && distance < 180;
        const steps = previous && continuous ? stardustEmission(distance, small) : 1;
        if (steps === 0) return;
        const from = previous && continuous ? previous : { x, y };
        for (let i = 0; i < steps; i++) {
          const progress = (i + 1) / steps;
          dust.push({
            x: from.x + (x - from.x) * progress + rnd(-1.2, 1.2),
            y: from.y + (y - from.y) * progress + rnd(-1.2, 1.2),
            vx: rnd(-0.025, 0.025), vy: rnd(-0.015, 0.03),
            r: rnd(0.35, 0.8), life: 1, decay: rnd(0.022, 0.04), strength: rnd(0.5, 1),
            color: dustTones[Math.floor(rnd(0, dustTones.length))] ?? starColor,
            glow: Math.random() < 0.22,
          });
        }
        if (dust.length > dustLimit) dust.splice(0, dust.length - dustLimit);
        lastDust = { x, y, time: now };
      };
      const halos = new Map<string, HTMLCanvasElement>();
      const halo = (color: string) => {
        const cached = halos.get(color); if (cached) return cached;
        const s = document.createElement("canvas"); s.width = s.height = 64;
        const sc = s.getContext("2d");
        if (sc) { const g = sc.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, color); g.addColorStop(0.12, color); g.addColorStop(1, "transparent"); sc.globalAlpha = 0.55; sc.fillStyle = g; sc.fillRect(0, 0, 64, 64); }
        halos.set(color, s); return s;
      };
      type Star = { x: number; y: number; r: number; a: number; depth: number; color: string; glow: boolean; magnitude: number; seed: number };
      // Fixed positions and temperature; only a slow, independent swell of light varies.
      // Faint background stars are scattered freely.
      const stars: Star[] = Array.from({ length: small ? 70 : 140 }, () => {
        const mag = Math.random() ** 2.4 * 0.4;
        return { x: Math.random(), y: Math.random(), r: 0.45 + mag * 1.35, a: 0.4 + mag * 0.65, depth: 0.35 + mag * 0.65, color: pickTone(), glow: false, magnitude: mag, seed: rnd(1, 10000) };
      });
      // Bright stars sit one per cell of a jittered grid, so every region of the sky gets its share.
      const cols = small ? 3 : 6, rows = small ? 6 : 5;
      for (let gx = 0; gx < cols; gx++) for (let gy = 0; gy < rows; gy++) {
        const mag = rnd(0.5, 1);
        stars.push({ x: (gx + rnd(0.12, 0.88)) / cols, y: (gy + rnd(0.12, 0.88)) / rows, r: 0.45 + mag * 1.35, a: 0.35 + mag * 0.65, depth: 0.35 + mag * 0.65, color: pickTone(), glow: true, magnitude: mag, seed: rnd(1, 10000) });
      }
      // A small open cluster (Pleiades-like) of young blue-white stars in the upper right.
      const cx = small ? 0.8 : 0.79, cy = small ? 0.2 : 0.22, spread = small ? 0.05 : 0.035;
      const blue = tone("--star-blue"), white = tone("--star-white");
      for (let i = 0; i < (small ? 14 : 24); i++) {
        const bright = i < 6, ang = rnd(0, Math.PI * 2), dist = Math.sqrt(Math.random()) * spread * (bright ? 0.8 : 1.3);
        stars.push({ x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist * (w / Math.max(h, 1)), r: bright ? rnd(0.85, 1.15) : rnd(0.4, 0.8), a: bright ? rnd(0.6, 0.78) : rnd(0.35, 0.6), depth: 0.8, color: bright ? blue : white, glow: bright, magnitude: bright ? 0.45 : 0.15, seed: rnd(1, 10000) });
      }
      const draw = (now = performance.now()) => {
        const delta = Math.min((now - previous) / 16.667, 2);
        previous = now;
        ctx.clearRect(0, 0, w, h);
        offsetX += ((mouse.x - w / 2) * 0.003 - offsetX) * 0.025;
        offsetY += ((mouse.y - h / 2) * 0.003 - offsetY) * 0.025;
        const sky = c.parentElement;
        if (sky && !reducedMotion) {
          sky.style.setProperty("--sky-x", `${-offsetX}px`);
          sky.style.setProperty("--sky-y", `${-offsetY}px`);
        }
        for (const st of stars) {
          const px = st.x * w - offsetX * st.depth, py = st.y * h - offsetY * st.depth;
          const light = reducedMotion ? { core: 0.9, halo: 0.7, haloScale: 1 } : stellarBreath(now / 1000, st.seed, st.magnitude);
          if (st.glow) {
            const R = st.r * 10 * light.haloScale;
            ctx.globalAlpha = Math.min(1, st.a * light.halo);
            ctx.drawImage(halo(st.color), px - R, py - R, R * 2, R * 2);
          }
          ctx.globalAlpha = Math.min(1, st.a * light.core);
          ctx.fillStyle = st.color;
          ctx.beginPath(); ctx.arc(px, py, st.r, 0, 7); ctx.fill();
        }
        // A whisper-thin trail follows pointer/touch movement, then disappears in under a second.
        for (let i = dust.length - 1; i >= 0; i--) {
          const p = dust[i];
          if (!p) continue;
          p.life -= p.decay * delta;
          if (p.life <= 0) { dust.splice(i, 1); continue; }
          p.x += p.vx * delta; p.y += p.vy * delta;
          const fade = stardustOpacity(p.life) * p.strength;
          const radius = p.r * (0.55 + p.life * 0.45);
          if (p.glow) {
            const R = radius * 4;
            ctx.globalAlpha = fade * 0.35;
            ctx.drawImage(halo(p.color), p.x - R, p.y - R, R * 2, R * 2);
          }
          ctx.globalAlpha = fade;
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
        // An occasional satellite: a faint steady point gliding slowly across, sometimes vanishing into Earth's shadow.
        if (!reducedMotion && !satellite && now >= nextSatellite) {
          const ltr = Math.random() < 0.5, speed = rnd(0.45, 0.75), tilt = rnd(-0.35, 0.35);
          satellite = { x: ltr ? -10 : w + 10, y: rnd(h * 0.08, h * 0.6), vx: (ltr ? 1 : -1) * speed, vy: speed * tilt, age: 0, fadeAt: Math.random() < 0.4 ? rnd(0.45, 0.8) : 2 };
          nextSatellite = now + rnd(16000, 30000);
        }
        if (satellite) {
          const s = satellite, progress = s.vx > 0 ? s.x / w : 1 - s.x / w;
          const fade = progress > s.fadeAt ? Math.max(0, 1 - (progress - s.fadeAt) * 8) : 1;
          ctx.globalAlpha = Math.min(1, s.age / 90) * fade * 0.7;
          ctx.fillStyle = white; ctx.beginPath(); ctx.arc(s.x, s.y, 0.9, 0, 7); ctx.fill();
          s.x += s.vx * delta; s.y += s.vy * delta; s.age += delta;
          if (s.x < -20 || s.x > w + 20 || fade <= 0) satellite = null;
        }
        ctx.globalAlpha = 1;
        if (!reducedMotion && !shooting && now >= nextMeteor) {
          const side = fromLeft ? "left" : "right", speed = rnd(9, 13);
          const x = fromLeft ? rnd(-40, w * 0.15) : rnd(w * 0.85, w + 40);
          shooting = { x, y: rnd(h * 0.04, h * 0.3), ...meteorVelocity(side, speed), life: 1, decay: meteorDecay(side, x, w, speed) };
          fromLeft = !fromLeft;
          nextMeteor = now + rnd(4200, 8500);
        }
        if (shooting) {
          const s = shooting;
          const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 14, s.y - s.vy * 14);
          g.addColorStop(0, starColor); g.addColorStop(1, "transparent");
          ctx.globalAlpha = Math.min(1, s.life * 6, (1 - s.life) * 8) * 0.9;
          ctx.strokeStyle = g; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 14, s.y - s.vy * 14); ctx.stroke();
          ctx.fillStyle = starColor; ctx.shadowColor = starColor; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(s.x, s.y, 1.3, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
          s.x += s.vx * delta; s.y += s.vy * delta; s.life -= s.decay * delta;
          if (s.life <= 0) shooting = null;
        }
        ctx.globalAlpha = 1;
        if (!reducedMotion) raf = requestAnimationFrame(draw);
      };
      draw();
    } else {
      const colors = ["#f2a65a", "#e9c46a", "#f4978e", "#ffffff", "#b5c99a"];
      type B = { x: number; y: number; vx: number; vy: number; flap: number; col: string; perch: { el: Element; ox: number; oy: number } | null; rest: number };
      const bs: B[] = Array.from({ length: small ? 5 : 9 }, () => ({ x: rnd(0, w), y: rnd(0, h), vx: rnd(-1, 1), vy: rnd(-1, 1), flap: rnd(0, 6), col: colors[Math.floor(rnd(0, colors.length))] ?? colors[0] ?? "", perch: null, rest: 0 }));
      const drops = Array.from({ length: small ? 40 : 90 }, () => ({ x: rnd(0, w), y: rnd(0, h), l: rnd(6, 14), v: rnd(3, 6) }));
      const petals = Array.from({ length: 18 }, () => ({ x: rnd(0, w), y: rnd(0, h), r: rnd(1, 2.5), p: rnd(0, 6) }));
      const drawB = (b: B, sitting: boolean) => {
        const open = sitting ? 0.35 + Math.abs(Math.sin(b.flap * 0.15)) * 0.25 : Math.abs(Math.sin(b.flap));
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(sitting ? 0 : ang * 0.3);
        ctx.fillStyle = b.col; ctx.globalAlpha = 0.9;
        for (const side of [-1, 1]) {
          ctx.save(); ctx.scale(side * (0.25 + open * 0.75), 1);
          ctx.beginPath(); ctx.ellipse(6, -4, 7, 5.5, -0.5, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.ellipse(5, 4, 4.5, 3.5, 0.5, 0, 7); ctx.fill();
          ctx.restore();
        }
        ctx.globalAlpha = 1; ctx.fillStyle = "#4a3426"; ctx.fillRect(-0.8, -6, 1.6, 12);
        ctx.restore();
      };
      const draw = () => {
        t++;
        ctx.clearRect(0, 0, w, h);
        // warm sun
        const sx = w * 0.82, sy = h * 0.16, pulse = 1 + Math.sin(t * 0.01) * 0.04;
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 260 * pulse);
        sg.addColorStop(0, "rgba(255,226,160,0.9)"); sg.addColorStop(0.25, "rgba(255,200,130,0.35)"); sg.addColorStop(1, "rgba(255,200,130,0)");
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 260 * pulse, 0, 7); ctx.fill();
        // gentle drizzle
        ctx.strokeStyle = "rgba(120,140,170,0.18)"; ctx.lineWidth = 1;
        for (const d of drops) {
          ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 1.5, d.y + d.l); ctx.stroke();
          d.y += d.v; d.x -= 0.4; if (d.y > h) { d.y = -20; d.x = rnd(0, w + 50); }
        }
        // floating pollen
        for (const p of petals) {
          p.p += 0.01; p.y -= 0.15; p.x += Math.sin(p.p) * 0.3; if (p.y < 0) p.y = h;
          ctx.fillStyle = "rgba(255,240,200,0.7)"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
        }
        const idle = performance.now() - mouse.last > 1200;
        const perches = idle ? Array.from(document.querySelectorAll("[data-perch]")) : [];
        bs.forEach((b, i) => {
          b.flap += b.perch ? 1 : 0.45;
          if (b.perch) {
            const r = b.perch.el.getBoundingClientRect();
            const tx = r.left + b.perch.ox * r.width, ty = r.top - 4;
            b.x += (tx - b.x) * 0.06; b.y += (ty - b.y) * 0.06;
            if (!idle) { b.perch = null; b.vy = -2; }
          } else {
            if (idle && perches.length && Math.random() < 0.01) {
               const el = perches[i % perches.length];
               if (!el) return;
              const r = el.getBoundingClientRect();
              if (r.bottom > 0 && r.top < h) b.perch = { el, ox: rnd(0.15, 0.85), oy: 0 };
            }
            // flee/curiosity near cursor
            const dx = b.x - mouse.x, dy = b.y - mouse.y, dist = Math.hypot(dx, dy);
             if (dist > 0 && dist < 120) { b.vx += (dx / dist) * 0.3; b.vy += (dy / dist) * 0.3; }
            b.vx += rnd(-0.15, 0.15); b.vy += rnd(-0.15, 0.15) - 0.005;
            const sp = Math.hypot(b.vx, b.vy); if (sp > 2.2) { b.vx *= 2.2 / sp; b.vy *= 2.2 / sp; }
            b.x += b.vx; b.y += b.vy + Math.sin(b.flap) * 0.6;
            if (b.x < -20) b.x = w + 20; if (b.x > w + 20) b.x = -20; if (b.y < -20) b.y = h + 20; if (b.y > h + 20) b.y = -20;
          }
          drawB(b, !!b.perch && Math.hypot(b.vx, b.vy) >= 0);
        });
         if (!reducedMotion) raf = requestAnimationFrame(draw);
      };
      draw();
    }
    return () => { leaveDust = null; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); };
  }, [theme]);

  return <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
    {theme === "dark" && <div className="celestial-space absolute inset-0">
      <div className="sky-galaxies"><b /><b /><b /><b /></div>
      <div className="star-depth star-depth-far"><i /></div>
      <div className="star-depth star-depth-middle"><i /><em /></div>
      <div className="star-depth star-depth-near"><i /></div>
      <div className="sky-airglow" />
    </div>}
    <canvas ref={ref} className="absolute inset-0" />
  </div>;
}
