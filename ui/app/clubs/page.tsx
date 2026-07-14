"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import ParticleCanvas from "@/components/ParticleCanvas";
import Link from "next/link";

const CLUBS = [
  { name: "Real Madrid", league: "La Liga", manager: "Carlo Ancelotti", players: 3, founded: 1902, color: "#F59E0B" },
  { name: "FC Barcelona", league: "La Liga", manager: "Hansi Flick", players: 5, founded: 1899, color: "#EF4444" },
  { name: "Atlético Madrid", league: "La Liga", manager: "Diego Simeone", players: 1, founded: 1903, color: "#EF4444" },
  { name: "Manchester City", league: "Premier League", manager: "Pep Guardiola", players: 3, founded: 1880, color: "#3B82F6" },
  { name: "Liverpool FC", league: "Premier League", manager: "Arne Slot", players: 3, founded: 1892, color: "#EF4444" },
  { name: "Arsenal FC", league: "Premier League", manager: "Mikel Arteta", players: 2, founded: 1886, color: "#EF4444" },
  { name: "Chelsea FC", league: "Premier League", manager: "Enzo Maresca", players: 2, founded: 1905, color: "#3B82F6" },
  { name: "Bayern Munich", league: "Bundesliga", manager: "Vincent Kompany", players: 2, founded: 1900, color: "#EF4444" },
  { name: "Borussia Dortmund", league: "Bundesliga", manager: "Niko Kovač", players: 0, founded: 1909, color: "#F59E0B" },
  { name: "Juventus FC", league: "Serie A", manager: "Thiago Motta", players: 0, founded: 1897, color: "#9BA8B4" },
  { name: "Inter Milan", league: "Serie A", manager: "Simone Inzaghi", players: 2, founded: 1908, color: "#3B82F6" },
  { name: "Paris Saint-Germain", league: "Ligue 1", manager: "Luis Enrique", players: 3, founded: 1970, color: "#3B82F6" },
];

const LEAGUES_FILTER = ["All", "Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1"];

export default function ClubsPage() {
  const [filter, setFilter] = useState("All");

  const filtered = CLUBS.filter((c) => filter === "All" || c.league === filter);

  return (
    <div className="relative min-h-screen bg-background">
      <ParticleCanvas />
      <Navbar />
      <div className="relative z-10 pt-24 px-6 max-w-7xl mx-auto pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <span className="text-xs font-mono text-accent-transfer tracking-[0.3em] uppercase">Knowledge Graph</span>
          <h1 className="text-4xl font-bold mt-2" style={{ fontFamily: "Space Grotesk, sans-serif" }}>Clubs</h1>
          <p className="text-text-secondary mt-2">{CLUBS.length} clubs across 5 leagues</p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="flex flex-wrap gap-2 mb-8">
          {LEAGUES_FILTER.map((l) => (
            <button key={l} onClick={() => setFilter(l)}
              className={`px-4 py-1.5 rounded-xl text-sm transition-all border ${filter === l ? "bg-accent-transfer/10 border-accent-transfer text-accent-transfer" : "border-border text-text-secondary hover:text-text-primary"}`}>
              {l}
            </button>
          ))}
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((club, i) => (
            <motion.div key={club.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -5, borderColor: club.color + "80" }}
              className="glass-card rounded-2xl p-5 border border-border cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4" style={{ background: club.color + "15", border: `1px solid ${club.color}30` }}>
                🏟️
              </div>
              <h3 className="font-semibold group-hover:text-accent-graph transition-colors" style={{ fontFamily: "Space Grotesk, sans-serif" }}>{club.name}</h3>
              <div className="text-xs text-text-secondary mt-1 mb-4">{club.league}</div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-secondary font-mono">Manager</span>
                  <span className="text-text-primary">{club.manager}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary font-mono">Players in graph</span>
                  <span style={{ color: club.color }}>{club.players}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary font-mono">Founded</span>
                  <span className="text-text-primary">{club.founded}</span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-border/50">
                <Link href="/graph" className="text-xs font-mono text-accent-graph hover:underline">View in Graph →</Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
