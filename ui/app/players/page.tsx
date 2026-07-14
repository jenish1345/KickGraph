"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import ParticleCanvas from "@/components/ParticleCanvas";
import { NODE_COLORS } from "@/lib/utils";

const PLAYERS = [
  { name: "Kylian Mbappé", age: 26, position: "Forward", club: "Real Madrid", league: "La Liga", nation: "France", goals: 28, assists: 8, value: 200 },
  { name: "Erling Haaland", age: 24, position: "Striker", club: "Manchester City", league: "Premier League", nation: "Norway", goals: 31, assists: 5, value: 180 },
  { name: "Mohamed Salah", age: 32, position: "Forward", club: "Liverpool FC", league: "Premier League", nation: "Egypt", goals: 27, assists: 14, value: 60 },
  { name: "Vinícius Jr.", age: 24, position: "Forward", club: "Real Madrid", league: "La Liga", nation: "Brazil", goals: 22, assists: 11, value: 180 },
  { name: "Jude Bellingham", age: 21, position: "Midfielder", club: "Real Madrid", league: "La Liga", nation: "England", goals: 19, assists: 12, value: 180 },
  { name: "Lamine Yamal", age: 17, position: "Forward", club: "FC Barcelona", league: "La Liga", nation: "Spain", goals: 15, assists: 18, value: 120 },
  { name: "Bukayo Saka", age: 23, position: "Forward", club: "Arsenal FC", league: "Premier League", nation: "England", goals: 18, assists: 14, value: 150 },
  { name: "Harry Kane", age: 31, position: "Striker", club: "Bayern Munich", league: "Bundesliga", nation: "England", goals: 30, assists: 9, value: 80 },
  { name: "Cole Palmer", age: 22, position: "Midfielder", club: "Chelsea FC", league: "Premier League", nation: "England", goals: 24, assists: 15, value: 100 },
  { name: "Raphinha", age: 28, position: "Forward", club: "FC Barcelona", league: "La Liga", nation: "Brazil", goals: 24, assists: 13, value: 70 },
  { name: "Lautaro Martínez", age: 27, position: "Striker", club: "Inter Milan", league: "Serie A", nation: "Argentina", goals: 25, assists: 8, value: 100 },
  { name: "Ousmane Dembélé", age: 27, position: "Forward", club: "PSG", league: "Ligue 1", nation: "France", goals: 21, assists: 16, value: 70 },
  { name: "Robert Lewandowski", age: 36, position: "Striker", club: "FC Barcelona", league: "La Liga", nation: "Germany", goals: 23, assists: 6, value: 15 },
  { name: "Phil Foden", age: 24, position: "Midfielder", club: "Manchester City", league: "Premier League", nation: "England", goals: 21, assists: 9, value: 130 },
  { name: "Pedri", age: 22, position: "Midfielder", club: "FC Barcelona", league: "La Liga", nation: "Spain", goals: 9, assists: 12, value: 90 },
];

const LEAGUES = ["All", "Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1"];
const POSITIONS = ["All", "Forward", "Striker", "Midfielder"];

export default function PlayersPage() {
  const [leagueFilter, setLeagueFilter] = useState("All");
  const [posFilter, setPosFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"goals" | "assists" | "value" | "age">("goals");
  const [selected, setSelected] = useState<(typeof PLAYERS)[0] | null>(null);

  const filtered = PLAYERS
    .filter((p) => (leagueFilter === "All" || p.league === leagueFilter))
    .filter((p) => (posFilter === "All" || p.position === posFilter))
    .sort((a, b) => b[sortBy] - a[sortBy]);

  return (
    <div className="relative min-h-screen bg-background">
      <ParticleCanvas />
      <Navbar />
      <div className="relative z-10 pt-24 px-6 max-w-7xl mx-auto pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <span className="text-xs font-mono text-accent-graph tracking-[0.3em] uppercase">Knowledge Graph</span>
          <h1 className="text-4xl font-bold mt-2" style={{ fontFamily: "Space Grotesk, sans-serif" }}>Players</h1>
          <p className="text-text-secondary mt-2">{PLAYERS.length} players across 5 leagues</p>
        </motion.div>

        {/* Filters */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="flex flex-wrap gap-3 mb-8">
          <div className="flex gap-1 glass-card rounded-xl p-1 border border-border">
            {LEAGUES.map((l) => (
              <button key={l} onClick={() => setLeagueFilter(l)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${leagueFilter === l ? "bg-accent-graph text-white" : "text-text-secondary hover:text-text-primary"}`}>
                {l}
              </button>
            ))}
          </div>
          <div className="flex gap-1 glass-card rounded-xl p-1 border border-border">
            {POSITIONS.map((p) => (
              <button key={p} onClick={() => setPosFilter(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${posFilter === p ? "bg-accent-ai text-white" : "text-text-secondary hover:text-text-primary"}`}>
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-1 glass-card rounded-xl p-1 border border-border">
            {(["goals", "assists", "value", "age"] as const).map((s) => (
              <button key={s} onClick={() => setSortBy(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${sortBy === s ? "bg-accent-transfer text-white" : "text-text-secondary hover:text-text-primary"}`}>
                {s}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Player grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ y: -6, boxShadow: "0 8px 40px rgba(59,130,246,0.2)" }}
              onClick={() => setSelected(p)}
              className="glass-card rounded-2xl p-5 border border-border cursor-pointer group"
            >
              {/* Avatar placeholder */}
              <div className="w-12 h-12 rounded-full bg-accent-graph/20 border border-accent-graph/30 flex items-center justify-center text-lg mb-4">
                ⚽
              </div>
              <h3 className="font-semibold text-sm group-hover:text-accent-graph transition-colors" style={{ fontFamily: "Space Grotesk, sans-serif" }}>{p.name}</h3>
              <div className="flex items-center gap-2 mt-1 mb-4">
                <span className="text-xs text-text-secondary">{p.position}</span>
                <span className="text-text-secondary/30">·</span>
                <span className="text-xs text-text-secondary">{p.club}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: "Goals", value: p.goals, color: "#3B82F6" },
                  { label: "Assists", value: p.assists, color: "#8B5CF6" },
                  { label: "€M", value: p.value, color: "#F59E0B" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-lg py-2" style={{ background: stat.color + "12" }}>
                    <div className="text-base font-bold" style={{ color: stat.color, fontFamily: "Space Grotesk, sans-serif" }}>{stat.value}</div>
                    <div className="text-[10px] text-text-secondary">{stat.label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: NODE_COLORS.nation }} />
                <span className="text-xs text-text-secondary">{p.nation}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Player detail modal */}
      {selected && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-3xl p-8 border border-border max-w-md w-full">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold" style={{ fontFamily: "Space Grotesk, sans-serif" }}>{selected.name}</h2>
                <p className="text-text-secondary text-sm mt-1">{selected.position} · Age {selected.age}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-text-secondary hover:text-text-primary text-xl">×</button>
            </div>
            <div className="space-y-3 text-sm">
              {[
                { label: "Club", value: selected.club, color: "#0D9488" },
                { label: "League", value: selected.league, color: "#F59E0B" },
                { label: "Nation", value: selected.nation, color: "#22C55E" },
                { label: "Goals", value: String(selected.goals), color: "#3B82F6" },
                { label: "Assists", value: String(selected.assists), color: "#8B5CF6" },
                { label: "Market Value", value: `€${selected.value}M`, color: "#F59E0B" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-2 border-b border-border/50">
                  <span className="text-text-secondary font-mono text-xs">{row.label}</span>
                  <span className="font-medium text-sm" style={{ color: row.color }}>{row.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
