import { useEffect, useRef } from "react";

const FLOWER_PALETTES = [
  ["#ffe3ec", "#f9b6c8", "#F7D560"],
  ["#ffd6e0", "#ee8fa6", "#FFF3B0"],
  ["#FFFFFF", "#ffe8f0", "#F6C945"],
  ["#FBD3A8", "#F4A261", "#FFF3B0"],
  ["#E4C1F9", "#D3A4F9", "#FCEFB4"],
];

export default function FlowerCanvas({ isCelebrating, burstSignal }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const celebratingRef = useRef(isCelebrating);

  useEffect(() => {
    celebratingRef.current = isCelebrating;
  }, [isCelebrating]);

  const isMobile = () => window.innerWidth < 640;

  const createPetal = (canvas, x, y, burst = false) => {
    const palette = FLOWER_PALETTES[Math.floor(Math.random() * FLOWER_PALETTES.length)];
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? 2.4 + Math.random() * 5.8 : 0.75 + Math.random() * 1.25;

    return {
      x: x ?? (Math.random() < 0.5 ? -16 : Math.random() * canvas.width),
      y: y ?? -16 - Math.random() * 32,
      vx: burst ? Math.cos(angle) * speed : 0.85 + Math.random() * 1.2,
      vy: burst ? Math.sin(angle) * speed - 2.0 : 0.65 + Math.random() * 1.1,
      size: burst ? 9 + Math.random() * 9 : 7 + Math.random() * 7,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.055,
      type: burst && Math.random() < 0.55 ? "flower" : "petal",
      colors: palette,
      alpha: burst ? 1 : 0.82,
      gravity: burst ? 0.068 : 0.004,
      swayOffset: Math.random() * Math.PI * 2,
    };
  };

  // Trigger lightweight burst whenever burstSignal updates
  useEffect(() => {
    if (!burstSignal || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const maxCap = isMobile() ? 65 : 115;
    const desired = isMobile() ? Math.min(burstSignal.count || 40, 38) : burstSignal.count || 60;
    const available = Math.max(0, maxCap - particlesRef.current.length);
    const toSpawn = Math.min(desired, available + 20);

    for (let i = 0; i < toSpawn; i++) {
      particlesRef.current.push(createPetal(canvas, burstSignal.x, burstSignal.y, true));
    }
  }, [burstSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { alpha: true });

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const initialCount = isMobile() ? 9 : 14;
    particlesRef.current = Array.from({ length: initialCount }, () =>
      createPetal(canvas, Math.random() * canvas.width, Math.random() * canvas.height, false)
    );

    const drawFlower = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;

      if (p.type === "flower") {
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -p.size * 0.6, p.size * 0.35, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? p.colors[0] : p.colors[1];
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.26, 0, Math.PI * 2);
        ctx.fillStyle = p.colors[2];
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 0.78);
        ctx.quadraticCurveTo(p.size * 0.6, 0, 0, p.size * 0.82);
        ctx.quadraticCurveTo(-p.size * 0.6, 0, 0, -p.size * 0.78);
        ctx.fillStyle = p.colors[0];
        ctx.fill();
      }

      ctx.restore();
    };

    let rafId;
    let tick = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tick += 0.02;

      const mobile = isMobile();
      const maxParticles = mobile ? 65 : 115;
      const windGust = Math.sin(tick * 0.7) * 0.4 + 0.32;
      const spawnChance = celebratingRef.current ? (mobile ? 0.18 : 0.28) : mobile ? 0.04 : 0.07;

      if (Math.random() < spawnChance && particlesRef.current.length < maxParticles) {
        particlesRef.current.push(createPetal(canvas));
      }

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.vy += p.gravity;
        p.x += p.vx + windGust + Math.sin(tick + p.swayOffset) * 0.45;
        p.y += p.vy;
        p.rotation += p.vRot;

        if (p.y > canvas.height + 40 || p.x < -50 || p.x > canvas.width + 50) {
          list.splice(i, 1);
        } else {
          drawFlower(p);
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="flower-canvas" aria-hidden="true" />;
}
