"use client";

import { useEffect, useRef, useState } from "react";
import { GRAPH_NODES, GRAPH_EDGES, NODE_COLORS, NODE_SIZES } from "@/lib/utils";

interface AnimatedNode {
  id: string;
  label: string;
  type: string;
  cx: number;
  cy: number;
  vx: number;
  vy: number;
  visible: boolean;
  delay: number;
}

export default function HeroGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const nodesRef = useRef<AnimatedNode[]>([]);
  const startTimeRef = useRef<number>(Date.now());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();

    // Init nodes
    nodesRef.current = GRAPH_NODES.map((n, i) => ({
      id: n.id,
      label: n.label,
      type: n.type,
      cx: n.x * canvas.width,
      cy: n.y * canvas.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      visible: false,
      delay: i * 200,
    }));

    setTimeout(() => setReady(true), 500);

    const draw = () => {
      const now = Date.now();
      const elapsed = now - startTimeRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const nodes = nodesRef.current;

      // Show nodes progressively
      nodes.forEach((n) => {
        if (elapsed > n.delay) n.visible = true;
      });

      // Move nodes gently
      nodes.forEach((n) => {
        n.cx += n.vx;
        n.cy += n.vy;
        const pad = 60;
        if (n.cx < pad || n.cx > canvas.width - pad) n.vx *= -1;
        if (n.cy < pad || n.cy > canvas.height - pad) n.vy *= -1;
      });

      // Draw edges
      GRAPH_EDGES.forEach((e) => {
        const from = nodes.find((n) => n.id === e.from);
        const to = nodes.find((n) => n.id === e.to);
        if (!from?.visible || !to?.visible) return;

        const grad = ctx.createLinearGradient(from.cx, from.cy, to.cx, to.cy);
        grad.addColorStop(0, NODE_COLORS[from.type] + "60");
        grad.addColorStop(1, NODE_COLORS[to.type] + "60");

        ctx.beginPath();
        ctx.moveTo(from.cx, from.cy);
        ctx.lineTo(to.cx, to.cy);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Animated data packet
        const t = ((now * 0.0008) % 1);
        const px = from.cx + (to.cx - from.cx) * t;
        const py = from.cy + (to.cy - from.cy) * t;
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fillStyle = NODE_COLORS[from.type] + "cc";
        ctx.fill();
      });

      // Draw nodes
      nodes.forEach((n) => {
        if (!n.visible) return;
        const color = NODE_COLORS[n.type] || "#9BA8B4";
        const r = NODE_SIZES[n.type] || 8;

        // Pulse ring
        const pulse = Math.sin(now * 0.002 + n.cx) * 0.5 + 0.5;
        ctx.beginPath();
        ctx.arc(n.cx, n.cy, r + 6 + pulse * 4, 0, Math.PI * 2);
        ctx.strokeStyle = color + "22";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Glow
        const grd = ctx.createRadialGradient(n.cx, n.cy, 0, n.cx, n.cy, r * 3);
        grd.addColorStop(0, color + "55");
        grd.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(n.cx, n.cy, r * 3, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.arc(n.cx, n.cy, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // Label
        ctx.font = `500 11px Inter, sans-serif`;
        ctx.fillStyle = "#F4F7FA";
        ctx.textAlign = "center";
        ctx.fillText(n.label, n.cx, n.cy + r + 16);
      });

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 1.5s ease" }}
    />
  );
}
