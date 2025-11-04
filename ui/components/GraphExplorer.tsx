"use client";

import { useEffect, useRef, useState } from "react";
import { NODE_COLORS, NODE_SIZES, GRAPH_NODES, GRAPH_EDGES } from "@/lib/utils";
import { motion } from "framer-motion";
import { Search, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface CanvasNode {
  id: string
  label: string
  type: string
  cx: number
  cy: number
  vx: number
  vy: number
  selected: boolean
  highlighted: boolean
}

const FILTERS = ["All", "Player", "Club", "League", "Manager", "Nation"];

export default function GraphExplorer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const nodesRef  = useRef<CanvasNode[]>([]);
  const zoomRef   = useRef(1);

  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState("All");
  const [selected, setSelected] = useState<CanvasNode | null>(null);
  const [, forceUpdate] = useState(0); // just to re-render zoom label

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // scatter nodes across canvas using normalized positions from utils
    nodesRef.current = GRAPH_NODES.map((n) => ({
      id:    n.id,
      label: n.label,
      type:  n.type,
      cx: n.x * canvas.width,
      cy: n.y * canvas.height,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      selected:    false,
      highlighted: true,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const nodes = nodesRef.current;
      const now   = Date.now();
      const z     = zoomRef.current;

      ctx.save();
      ctx.scale(z, z);

      // draw edges first so nodes sit on top
      for (const e of GRAPH_EDGES) {
        const src = nodes.find((n) => n.id === e.from);
        const dst = nodes.find((n) => n.id === e.to);
        if (!src || !dst) continue;

        const a = src.highlighted && dst.highlighted ? 0.5 : 0.08;

        ctx.beginPath();
        ctx.moveTo(src.cx / z, src.cy / z);
        ctx.lineTo(dst.cx / z, dst.cy / z);
        ctx.strokeStyle = `rgba(59,130,246,${a})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // only bother rendering edge labels when both endpoints are visible
        if (a > 0.1) {
          const mx = ((src.cx + dst.cx) / 2) / z;
          const my = ((src.cy + dst.cy) / 2) / z;
          ctx.font      = "8px JetBrains Mono, monospace";
          ctx.fillStyle = "rgba(155,168,180,0.6)";
          ctx.textAlign = "center";
          ctx.fillText(e.label, mx, my - 4);
        }
      }

      for (const n of nodes) {
        const color = NODE_COLORS[n.type] ?? "#9BA8B4";
        const baseR = NODE_SIZES[n.type]  ?? 8;
        const r     = baseR * (n.selected ? 1.5 : 1);
        const alpha = n.highlighted ? 1 : 0.2;
        const cx    = n.cx / z;
        const cy    = n.cy / z;

        // pulsing ring when selected
        if (n.selected) {
          const pulse = Math.sin(now * 0.004) * 0.5 + 0.5;
          ctx.beginPath();
          ctx.arc(cx, cy, r + 8 + pulse * 6, 0, Math.PI * 2);
          ctx.strokeStyle = color + "44";
          ctx.lineWidth   = 2;
          ctx.stroke();
        }

        // soft glow behind the node
        const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.5);
        const glowHex = Math.round(0.4 * alpha * 255).toString(16).padStart(2, "0");
        grd.addColorStop(0, color + glowHex);
        grd.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(cx, cy, r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // solid node circle
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.globalAlpha = 1;

        // label below
        ctx.font      = `${n.selected ? "bold " : ""}11px Inter, sans-serif`;
        ctx.fillStyle = `rgba(244,247,250,${alpha * 0.9})`;
        ctx.textAlign = "center";
        ctx.fillText(n.label, cx, cy + r + 14);

        // drift movement — bounce off edges
        n.cx += n.vx;
        n.cy += n.vy;
        const pad = 40;
        if (n.cx / z < pad || n.cx / z > canvas.width  - pad) n.vx *= -1;
        if (n.cy / z < pad || n.cy / z > canvas.height - pad) n.vy *= -1;
      }

      ctx.restore();
      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // re-run whenever search or filter changes
  useEffect(() => {
    const q = search.toLowerCase();
    for (const n of nodesRef.current) {
      const typeMatch   = filter === "All" || n.type.toLowerCase() === filter.toLowerCase();
      const searchMatch = !q || n.label.toLowerCase().includes(q);
      n.highlighted = typeMatch && searchMatch;
    }
  }, [search, filter]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const z    = zoomRef.current;
    const mx   = (e.clientX - rect.left) / z;
    const my   = (e.clientY - rect.top)  / z;

    let hit: CanvasNode | null = null;
    for (const n of nodesRef.current) {
      const r  = (NODE_SIZES[n.type] ?? 8) + 10; // slightly generous hit area
      const dx = n.cx / z - mx;
      const dy = n.cy / z - my;
      if (dx * dx + dy * dy < r * r) {
        hit = n;
        break;
      }
    }

    // update selection state
    for (const n of nodesRef.current) n.selected = n.id === hit?.id;
    setSelected(hit);

    // dim everything except the selected node and its direct neighbours
    if (hit) {
      const visible = new Set<string>([hit.id]);
      for (const edge of GRAPH_EDGES) {
        if (edge.from === hit.id) visible.add(edge.to);
        if (edge.to   === hit.id) visible.add(edge.from);
      }
      for (const n of nodesRef.current) n.highlighted = visible.has(n.id);
    } else {
      for (const n of nodesRef.current) n.highlighted = true;
    }
  };

  const changeZoom = (delta: number) => {
    zoomRef.current = Math.min(Math.max(zoomRef.current + delta, 0.4), 3);
    forceUpdate((x) => x + 1);
  };

  return (
    <div className="relative w-full h-full">

      {/* top controls bar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap gap-3">

        {/* search */}
        <div className="flex items-center gap-2 glass-card rounded-xl px-3 py-2 flex-1 min-w-[180px] border border-border">
          <Search size={14} className="text-text-secondary shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search nodes..."
            className="bg-transparent text-sm outline-none text-text-primary placeholder-text-secondary w-full"
          />
        </div>

        {/* entity type filter */}
        <div className="flex gap-1 glass-card rounded-xl p-1 border border-border">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === f
                  ? "bg-accent-graph text-white"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* zoom controls */}
        <div className="flex gap-1 glass-card rounded-xl p-1 border border-border">
          <button onClick={() => changeZoom(+0.2)}  className="p-2 text-text-secondary hover:text-text-primary"><ZoomIn  size={14} /></button>
          <button onClick={() => changeZoom(-0.2)}  className="p-2 text-text-secondary hover:text-text-primary"><ZoomOut size={14} /></button>
          <button onClick={() => { zoomRef.current = 1; forceUpdate((x) => x + 1); }}
                  className="p-2 text-text-secondary hover:text-text-primary"><Maximize2 size={14} /></button>
        </div>
      </div>

      {/* main canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onClick={handleCanvasClick}
      />

      {/* info panel for selected node */}
      {selected && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute bottom-4 right-4 glass-card rounded-2xl p-5 border border-border w-64"
        >
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: NODE_COLORS[selected.type] }}
            />
            <span className="text-xs font-mono text-text-secondary capitalize">{selected.type}</span>
          </div>

          <h3
            className="text-lg font-bold mb-3"
            style={{ fontFamily: "Space Grotesk, sans-serif" }}
          >
            {selected.label}
          </h3>

          <div className="space-y-1.5 text-xs font-mono text-text-secondary">
            {GRAPH_EDGES
              .filter((e) => e.from === selected.id || e.to === selected.id)
              .map((e, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <span className="text-accent-transfer">{e.label}</span>
                  <span className="text-text-secondary/40">›</span>
                  <span className="text-text-secondary/80">
                    {e.from === selected.id ? e.to : e.from}
                  </span>
                </div>
              ))
            }
          </div>
        </motion.div>
      )}
    </div>
  );
}
