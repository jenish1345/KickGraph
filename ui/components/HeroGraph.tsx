"use client";

import { useEffect, useRef, useState } from "react";
import { GRAPH_NODES, GRAPH_EDGES, NODE_COLORS, NODE_SIZES } from "@/lib/utils";

// each node gets its initial canvas position + drift velocity
interface HeroNode {
  id:      string
  label:   string
  type:    string
  cx:      number
  cy:      number
  vx:      number
  vy:      number
  visible: boolean
  delay:   number   // ms before the node fades in
}

export default function HeroGraph() {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const rafRef     = useRef<number>(0);
  const nodesRef   = useRef<HeroNode[]>([]);
  const t0         = useRef(Date.now());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // stagger each node's appearance using its index
    nodesRef.current = GRAPH_NODES.map((n, i) => ({
      id:    n.id,
      label: n.label,
      type:  n.type,
      cx: n.x * canvas.width,
      cy: n.y * canvas.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      visible: false,
      delay:   i * 200,
    }));

    // small delay before we fade the canvas in
    setTimeout(() => setReady(true), 500);

    const draw = () => {
      const now     = Date.now();
      const elapsed = now - t0.current;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const nodes = nodesRef.current;

      // reveal nodes one by one
      for (const n of nodes) {
        if (elapsed > n.delay) n.visible = true;
      }

      // drift
      for (const n of nodes) {
        n.cx += n.vx;
        n.cy += n.vy;
        const pad = 60;
        if (n.cx < pad || n.cx > canvas.width  - pad) n.vx *= -1;
        if (n.cy < pad || n.cy > canvas.height - pad) n.vy *= -1;
      }

      // edges — gradient from source colour to target colour
      for (const e of GRAPH_EDGES) {
        const src = nodes.find((n) => n.id === e.from);
        const dst = nodes.find((n) => n.id === e.to);
        if (!src?.visible || !dst?.visible) continue;

        const grad = ctx.createLinearGradient(src.cx, src.cy, dst.cx, dst.cy);
        grad.addColorStop(0, NODE_COLORS[src.type] + "60");
        grad.addColorStop(1, NODE_COLORS[dst.type] + "60");

        ctx.beginPath();
        ctx.moveTo(src.cx, src.cy);
        ctx.lineTo(dst.cx, dst.cy);
        ctx.strokeStyle = grad;
        ctx.lineWidth   = 1;
        ctx.stroke();

        // tiny dot travelling along the edge to suggest data flow
        const pct = (now * 0.0008) % 1;
        ctx.beginPath();
        ctx.arc(
          src.cx + (dst.cx - src.cx) * pct,
          src.cy + (dst.cy - src.cy) * pct,
          2, 0, Math.PI * 2
        );
        ctx.fillStyle = NODE_COLORS[src.type] + "cc";
        ctx.fill();
      }

      // nodes
      for (const n of nodes) {
        if (!n.visible) continue;

        const color = NODE_COLORS[n.type] ?? "#9BA8B4";
        const r     = NODE_SIZES[n.type]  ?? 8;

        // breathing ring
        const pulse = Math.sin(now * 0.002 + n.cx) * 0.5 + 0.5;
        ctx.beginPath();
        ctx.arc(n.cx, n.cy, r + 6 + pulse * 4, 0, Math.PI * 2);
        ctx.strokeStyle = color + "22";
        ctx.lineWidth   = 2;
        ctx.stroke();

        // glow
        const grd = ctx.createRadialGradient(n.cx, n.cy, 0, n.cx, n.cy, r * 3);
        grd.addColorStop(0, color + "55");
        grd.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(n.cx, n.cy, r * 3, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // solid core
        ctx.beginPath();
        ctx.arc(n.cx, n.cy, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // label
        ctx.font      = "500 11px Inter, sans-serif";
        ctx.fillStyle = "#F4F7FA";
        ctx.textAlign = "center";
        ctx.fillText(n.label, n.cx, n.cy + r + 16);
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 1.5s ease" }}
    />
  );
}
