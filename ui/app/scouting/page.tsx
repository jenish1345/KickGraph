"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import ParticleCanvas from "@/components/ParticleCanvas";

const PLAYERS = [
  { name: "Kylian Mbappé", age: 26, position: "Forward", club: "Real Madrid", league: "La Liga", nation: "France", goals: 28, assists: 8, value: 200, minutes: 2700 },
  { name: "Erling Haaland", age: 24, position: "Striker", club: "Manchester City", league: "Premier League", nation: "Norway", goals: 31, assists: 5, value: 180, minutes: 2520 },
  { name: "Lamine Yamal", age: 17, position: "Forward", club: "FC Barcelona", league: "La Liga", nation: "Spain", goals: 15, assists: 18, value: 120, minutes: 2800 },
  { name: "Jude Bellingham", age: 21, position: "Midfielder", club: "Real Madrid", league: "La Liga", nation: "England", goals: 19, assists: 12, value: 180, minutes: 2700 },
  { name: "Cole Palmer", age: 22, position: "Midfielder", club: "Chelsea FC", league: "Premier League", nation: "England", goals: 24, assists: 15, value: 100, minutes: 2890 },
  { name: "Bukayo Saka", age: 23, position: "Forward", club: "Arsenal FC", league: "Premier League", nation: "England", goals: 18, assists: 14, value: 150, minutes: 2750 },
  { name: "Pedri", age: 22, position: "Midfielder", club: "FC Barcelona", league: "La Liga", nation: "Spain", goals: 9, assists: 12, value: 90, minutes: 2400 },
  { name: "Raphinha", age: 28, position: "Forward", club: "FC Barcelona", league: "La Liga", nation: "Brazil", goals: 24, assists: 13, value: 70, minutes: 2800 },
  { name: "Phil Foden", age: 24, position: "Midfielder", club: "Manchester City", league: "Premier League", nation: "England", goals: 21, assists: 9, value: 130, minutes: 2600 },
  { name: "Bradley Barcola", age: 22, position: "Forward", club: "PSG", league: "Ligue 1", nation: "France", goals: 19, assists: 11, value: 80, minutes: 2700 },
  { name: "Lautaro Martínez", age: 27, position: "Striker", club: "Inter Milan", league: "Serie A", nation: "Argentina", goals: 25, assists: 8, value: 100, minutes: 2750 },
  { name: "Marcus Thuram", age: 27, position: "Striker", club: "Inter Milan", league: "Serie A", nation: "France", goals: 18, assists: 7, value: 65, minutes: 2600 },
];

function suitabilityScore(p: typeof PLAYERS[0], maxAge: number, minGoals: number, minAssists: number, maxValue: number): number {
  let score = 100;
  if (p.age > maxAge) score -= 30;
  if (p.goals < minGoals) score -= 25;
  if (p.assists < minAssists) score -= 20;
  if (p.value > maxValue) score -= 15;
  return Math.max(0, score);
}

export default function ScoutingPage() {
  const [maxAge, setMaxAge] = useState(30);
  const [minGoals, setMinGoals] = useState(10);
  const [minAssists, setMinAssists] = useState(5);
  const [maxValue, setMaxValue] = useState(200);
  const [position, setPosition] = useState("All");

  const ranked = useMemo(() => {
    return PLAYERS
      .filter((p) => position === "All" || p.position === position)
      .map((p) => ({ ...p, score: suitabilityScore(p, maxAge, minGoals, minAssists, maxValue) }))
      .sort((a, b) => b.score - a.score);
  }, [maxAge, minGoals, minAssists, maxValue, position]);

  return (
    <div className="relative min-h-screen bg-background">
      <ParticleCanvas />
      <Navbar />
      <div className="relative z-10 pt-24 px-6 max-w-7xl mx-auto pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <span className="text-xs font-mono text-accent-success tracking-[0.3em] uppercase">Intelligence Engine</span>
          <h1 className="text-4xl font-bold mt-2" style={{ fontFamily: "Space Grotesk, sans-serif" }}>Scouting</h1>
          <p className="text-text-secondary mt-2">SPARQL-powered player recommendations ranked by suitability score.</p>
        </motion.div>

        <div className="grid lg:grid-cols-[280px,1fr] gap-8">
          {/* Filters panel */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card rounded-2xl p-6 border border-border h-fit sticky top-24">
            <h3 className="text-sm font-semibold mb-5 text-text-secondary uppercase tracking-widest font-mono">Filters</h3>
            <div className="space-y-6">
              {/* Position */}
              <div>
                <label className="text-xs text-text-secondary font-mono block mb-2">Position</label>
                <div className="flex flex-wrap gap-1">
                  {["All", "Forward", "Striker", "Midfielder"].map((p) => (
                    <button key={p} onClick={() => setPosition(p)}
                      className={`px-2.5 py-1 rounded-lg text-xs transition-all ${position === p ? "bg-accent-success/20 text-accent-success border border-accent-success/30" : "text-text-secondary border border-border hover:border-border/80"}`}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sliders */}
              {[
                { label: "Max Age", value: maxAge, min: 16, max: 40, set: setMaxAge, color: "#3B82F6", unit: "yrs" },
                { label: "Min Goals", value: minGoals, min: 0, max: 35, set: setMinGoals, color: "#F59E0B", unit: "" },
                { label: "Min Assists", value: minAssists, min: 0, max: 20, set: setMinAssists, color: "#8B5CF6", unit: "" },
                { label: "Max Value", value: maxValue, min: 10, max: 250, set: setMaxValue, color: "#EF4444", unit: "€M" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between mb-2">
                    <label className="text-xs text-text-secondary font-mono">{s.label}</label>
                    <span className="text-xs font-mono" style={{ color: s.color }}>{s.value}{s.unit}</span>
                  </div>
                  <input type="range" min={s.min} max={s.max} value={s.value}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="w-full h-1 rounded-full appearance-none cursor-pointer"
                    style={{ accentColor: s.color }} />
                </div>
              ))}
            </div>
          </motion.div>

          {/* Results */}
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-text-secondary font-mono">{ranked.length} candidates found</span>
              <span className="text-xs text-text-secondary font-mono">Ranked by suitability score</span>
            </div>
            {ranked.map((p, i) => (
              <motion.div key={p.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -3, borderColor: "#3B82F6" }}
                className="glass-card rounded-2xl p-5 border border-border"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-accent-graph/15 border border-accent-graph/30 flex items-center justify-center text-xl">⚽</div>
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-surface border border-border flex items-center justify-center text-[9px] font-bold" style={{ color: p.score >= 75 ? "#00D26A" : p.score >= 50 ? "#F59E0B" : "#EF4444" }}>
                        {i + 1}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold" style={{ fontFamily: "Space Grotesk, sans-serif" }}>{p.name}</h3>
                      <p className="text-xs text-text-secondary">{p.position} · {p.club} · {p.league}</p>
                    </div>
                  </div>

                  {/* Suitability score */}
                  <div className="text-right">
                    <div className="text-2xl font-bold" style={{ color: p.score >= 75 ? "#00D26A" : p.score >= 50 ? "#F59E0B" : "#EF4444", fontFamily: "Space Grotesk, sans-serif" }}>
                      {p.score}
                    </div>
                    <div className="text-xs text-text-secondary">Suitability</div>
                  </div>
                </div>

                {/* Score bar */}
                <div className="mt-4 h-1 rounded-full bg-border overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${p.score}%` }} transition={{ duration: 0.8, delay: i * 0.05 }}
                    className="h-full rounded-full"
                    style={{ background: p.score >= 75 ? "#00D26A" : p.score >= 50 ? "#F59E0B" : "#EF4444" }} />
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-5 gap-3 mt-4 text-center text-xs">
                  {[
                    { label: "Age", value: p.age, color: "#3B82F6" },
                    { label: "Goals", value: p.goals, color: "#F59E0B" },
                    { label: "Assists", value: p.assists, color: "#8B5CF6" },
                    { label: "€M", value: p.value, color: "#EF4444" },
                    { label: "Mins", value: p.minutes, color: "#22C55E" },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-lg py-2" style={{ background: stat.color + "10" }}>
                      <div className="font-bold text-sm" style={{ color: stat.color }}>{stat.value}</div>
                      <div className="text-text-secondary mt-0.5">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Reason */}
                <div className="mt-3 text-xs text-text-secondary font-mono bg-background/40 rounded-lg px-3 py-2 border border-border/30">
                  {p.score >= 75
                    ? `✓ Strong match — ${p.goals} goals, ${p.assists} assists, age ${p.age}`
                    : p.score >= 50
                    ? `~ Partial match — review ${p.value > maxValue ? "market value" : "goal/assist numbers"}`
                    : `✗ Below threshold — does not meet minimum criteria`}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
