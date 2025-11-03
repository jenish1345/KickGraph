"use client";

import { useEffect, useRef } from "react";

// pick a random accent colour for each particle
const PALETTE = ["#3B82F6", "#8B5CF6", "#0D9488", "#F59E0B", "#22C55E"];

interface Particle {
  x:      number
  y:      number
  vx:     number
  vy:     number
  radius: number
  alpha:  number
  color:  string
}

export default function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const pts       = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // spawn 60 particles
    pts.current = Array.from({ length: 60 }, () => ({
      x:      Math.random() * canvas.width,
      y:      Math.random() * canvas.height,
      vx:     (Math.random() - 0.5) * 0.3,
      vy:     (Math.random() - 0.5) * 0.3,
      radius: Math.random() * 2.5 + 1,
      alpha:  Math.random() * 0.5 + 0.2,
      color:  PALETTE[Math.floor(Math.random() * PALETTE.length)],
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const particles = pts.current;

      // draw connecting lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx   = particles[i].x - particles[j].x;
          const dy   = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 140) continue;

          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(59,130,246,${(1 - dist / 140) * 0.12})`;
          ctx.lineWidth   = 0.5;
          ctx.stroke();
        }
      }

      for (const p of particles) {
        // glow
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4);
        grd.addColorStop(0, p.color + "44");
        grd.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // core dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.round(p.alpha * 255).toString(16).padStart(2, "0");
        ctx.fill();

        // move + bounce
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      }

      // subtle drifting light bands across the bg
      const t = Date.now() * 0.0003;
      for (let i = 0; i < 3; i++) {
        const x1 = (Math.sin(t + i * 2.1) * 0.5 + 0.5) * canvas.width;
        const x2 = (Math.cos(t + i * 1.7) * 0.5 + 0.5) * canvas.width;
        const band = ctx.createLinearGradient(x1, 0, x2, canvas.height);
        band.addColorStop(0,   "transparent");
        band.addColorStop(0.5, "rgba(59,130,246,0.04)");
        band.addColorStop(1,   "transparent");
        ctx.beginPath();
        ctx.moveTo(x1, 0);
        ctx.lineTo(x2, canvas.height);
        ctx.strokeStyle = band;
        ctx.lineWidth   = 80;
        ctx.stroke();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.7 }}
    />
  );
}
