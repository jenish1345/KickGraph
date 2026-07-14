"use client";

import { useEffect, useRef, useState } from "react";
import { NODE_COLORS, NODE_SIZES, GRAPH_NODES, GRAPH_EDGES } from "@/lib/utils";
import { motion } from "framer-motion";
import { Search, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface CanvasNode {
  id: string; label: string; type: string;
  cx: number; cy: number; vx: number; vy: number;
  selected: boolean; highlighted: boolean;
}

const ENTITY_FILTERS = ["All", "Player", "Club", "League", "Manager", "Nation"];

export default function GraphExplorer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const nodesRef = useRef<CanvasNode[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<CanvasNode | null>(null);
  const [zoom, setZoom] = useState(1);
  const zoomRef = useRef(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    nodesRef.current = GRAPH_NODES.map((n) => ({
      id: n.id, label: n.label, type: n.type,
      cx: n.x * canvas.width,
      cy: n.y * canvas.height,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      selected: false, highlighted: true,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const nodes = nodesRef.current;
      const now = Date.now();
      const z = zoomRef.current;

      ctx.save();
      ctx.scale(z, z);

      // Edges
      GRAPH_EDGES.forEach((e) => {
        const from = nodes.find((n) => n.id === e.from);
        const to = nodes.find((n) => n.id === e.to);
        if (!from || !to) return;
        const alpha = from.highlighted && to.highlighted ? 0.5 : 0.08;
        ctx.beginPath();
        ctx.moveTo(from.cx / z, from.cy / z);
        ctx.lineTo(to.cx / z, to.cy / z);
        ctx.strokeStyle = `rgba(59,130,246,${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Edge label
        if (from.highlighted && to.highlighted) {
          const mx = ((from.cx + to.cx) / 2) / z;
          const my = ((from.cy + to.cy) / 2) / z;
          ctx.font = "8px JetBrains Mono, monospace";
          ctx.fillStyle = "rgba(155,168,180,0.6)";
          ctx.textAlign = "center";
          ctx.fillText(e.label, mx, my - 4);
        }
      });

      // Nodes
      nodes.forEach((n) => {
        const color = NODE_COLORS[n.type] || "#9BA8B4";
        const r = (NODE_SIZES[n.type] || 8) * (n.selected ? 1.5 : 1);
        const alpha = n.highlighted ? 1 : 0.2;
        const cx = n.cx / z, cy = n.cy / z;

        // Pulse ring for selected
        if (n.selected) {
          const pulse = Math.sin(now * 0.004) * 0.5 + 0.5;
          ctx.beginPath();
          ctx.arc(cx, cy, r + 8 + pulse * 6, 0, Math.PI * 2);
          ctx.strokeStyle = color + "44";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Glow
        const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.5);
        grd.addColorStop(0, color + Math.round(0.4 * alpha * 255).toString(16).padStart(2, "0"));
        grd.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(cx, cy, r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Core
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.globalAlpha = 1;

        // Label
        ctx.font = `${n.selected ? "bold " : ""}11px Inter, sans-serif`;
        ctx.fillStyle = `rgba(244,247,250,${alpha * 0.9})`;
        ctx.textAlign = "center";
        ctx.fillText(n.label, cx, cy + r + 14);

        // Move
        n.cx += n.vx;
        n.cy += n.vy;
        const pad = 40;
        if (n.cx / z < pad || n.cx / z > canvas.width - pad) n.vx *= -1;
        if (n.cy / z < pad || n.cy / z > canvas.height - pad) n.vy *= -1;
      });

      ctx.restore();
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  // Search + filter
  useEffect(() => {
    const nodes = nodesRef.current;
    const q = search.toLowerCase();
    nodes.forEach((n) => {
      const matchType = filter === "All" || n.type.toLowerCase() === filter.toLowerCase();
      const matchSearch = !q || n.label.toLowerCase().includes(q);
      n.highlighted = matchType && matchSearch;
    });
  }, [search, filter]);

  // Click to select
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / zoomRef.current;
    const my = (e.clientY - rect.top) / zoomRef.current;
    const nodes = nodesRef.current;
    let hit: CanvasNode | null = null;
    for (const n of nodes) {
      const r = NODE_SIZES[n.type] || 8;
      const dx = n.cx / zoomRef.current - mx;
      const dy = n.cy / zoomRef.current - my;
      if (Math.sqrt(dx * dx + dy * dy) < r + 10) { hit = n; break; }
    }
    nodes.forEach((n) => (n.selected = n.id === hit?.id));
    setSelected(hit);
    // Highlight neighbors
    if (hit) {
      const neighbors = new Set([hit.id]);
      GRAPH_EDGES.forEach((edge) => {
        if (edge.from === hit!.id) neighbors.add(edge.to);
        if (edge.to === hit!.id) neighbors.add(edge.from);
      });
      nodes.forEach((n) => (n.highlighted = neighbors.has(n.id)));
    } else {
      nodes.forEach((n) => (n.highlighted = true));
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Controls */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 glass-card rounded-xl px-3 py-2 flex-1 min-w-[200px] border border-border">
          <Search size={14} className="text-text-secondary" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search nodes..."
            className="bg-transparent text-sm outline-none text-text-primary placeholder-text-secondary w-full"
          />
        </div>
        <div className="flex gap-1 glass-card rounded-xl p-1 border border-border">
          {ENTITY_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === f ? "bg-accent-graph text-white" : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex gap-1 glass-card rounded-xl p-1 border border-border">
          <button onClick={() => { zoomRef.current = Math.min(zoomRef.current + 0.2, 3); setZoom(zoomRef.current); }} className="p-2 text-text-secondary hover:text-text-primary"><ZoomIn size={14} /></button>
          <button onClick={() => { zoomRef.current = Math.max(zoomRef.current - 0.2, 0.4); setZoom(zoomRef.current); }} className="p-2 text-text-secondary hover:text-text-primary"><ZoomOut size={14} /></button>
          <button onClick={() => { zoomRef.current = 1; setZoom(1); }} className="p-2 text-text-secondary hover:text-text-primary"><Maximize2 size={14} /></button>
        </div>
      </div>

      {/* Canvas */}
      <canvas ref={canvasRef} className="w-full h-full cursor-crosshair" onClick={handleClick} />

      {/* Selected node panel */}
      {selected && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute bottom-4 right-4 glass-card rounded-2xl p-5 border border-border w-64"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: NODE_COLORS[selected.type] }} />
            <span className="text-xs font-mono text-text-secondary capitalize">{selected.type}</span>
          </div>
          <h3 className="text-lg font-bold mb-2" style={{ fontFamily: "Space Grotesk, sans-serif" }}>{selected.label}</h3>
          <div className="text-xs font-mono text-text-secondary space-y-1">
            {GRAPH_EDGES.filter((e) => e.from === selected.id || e.to === selected.id).map((e, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-accent-transfer">{e.label}</span>
                <span className="text-text-secondary/60">→</span>
                <span>{e.from === selected.id ? e.to : e.from}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
