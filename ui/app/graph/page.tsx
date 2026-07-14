"use client";

import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import ParticleCanvas from "@/components/ParticleCanvas";

const GraphExplorer = dynamic(() => import("@/components/GraphExplorer"), { ssr: false });

export default function GraphPage() {
  return (
    <div className="relative min-h-screen bg-background">
      <ParticleCanvas />
      <Navbar />
      <div className="relative z-10 pt-16 h-screen flex flex-col">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
              Graph Explorer
            </h1>
            <p className="text-xs text-text-secondary font-mono mt-0.5">
              575 triples · 17 nodes · 15 edges visualised
            </p>
          </div>
          <div className="flex gap-3">
            {[
              { label: "Players", color: "#3B82F6" },
              { label: "Clubs", color: "#0D9488" },
              { label: "Leagues", color: "#F59E0B" },
              { label: "Managers", color: "#EF4444" },
              { label: "Nations", color: "#22C55E" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-text-secondary">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex-1">
          <GraphExplorer />
        </div>
      </div>
    </div>
  );
}
