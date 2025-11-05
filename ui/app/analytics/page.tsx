"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import ParticleCanvas from "@/components/ParticleCanvas";
import StatCounter from "@/components/StatCounter";
import ScrollSection from "@/components/ScrollSection";

// all numbers pulled from kickgraph_query.py results
const LEAGUE_GOALS = [
  { league: "Premier League", players: 9,  goals: 161, color: "#3B82F6" },
  { league: "La Liga",        players: 9,  goals: 158, color: "#F59E0B" },
  { league: "Ligue 1",        players: 3,  goals: 61,  color: "#8B5CF6" },
  { league: "Serie A",        players: 2,  goals: 43,  color: "#0D9488" },
  { league: "Bundesliga",     players: 2,  goals: 42,  color: "#EF4444" },
];

// rough age buckets across the 25 players
const AGE_DIST = [
  { range: "17–20", count: 3 },
  { range: "21–23", count: 5 },
  { range: "24–26", count: 7 },
  { range: "27–29", count: 5 },
  { range: "30+",   count: 5 },
];

const TOP_SCORERS = [
  { name: "Haaland",     goals: 31, club: "Man City",  color: "#3B82F6" },
  { name: "Kane",        goals: 30, club: "Bayern",    color: "#EF4444" },
  { name: "Mbappé",      goals: 28, club: "Real Madrid", color: "#F59E0B" },
  { name: "Salah",       goals: 27, club: "Liverpool", color: "#22C55E" },
  { name: "Lautaro",     goals: 25, club: "Inter",     color: "#8B5CF6" },
  { name: "Raphinha",    goals: 24, club: "Barcelona", color: "#0D9488" },
  { name: "Palmer",      goals: 24, club: "Chelsea",   color: "#3B82F6" },
  { name: "Lewandowski", goals: 23, club: "Barcelona", color: "#F59E0B" },
];

const NATIONALITIES = [
  { nation: "England",   count: 6, color: "#3B82F6" },
  { nation: "France",    count: 4, color: "#8B5CF6" },
  { nation: "Spain",     count: 3, color: "#F59E0B" },
  { nation: "Brazil",    count: 2, color: "#22C55E" },
  { nation: "Norway",    count: 2, color: "#EF4444" },
  { nation: "Argentina", count: 2, color: "#0D9488" },
  { nation: "Germany",   count: 2, color: "#F59E0B" },
  { nation: "Others",    count: 4, color: "#9BA8B4" },
];

const MARKET_VALUES = [
  { name: "Mbappé",     value: 200, color: "#F59E0B" },
  { name: "Haaland",    value: 180, color: "#3B82F6" },
  { name: "Vinícius",   value: 180, color: "#22C55E" },
  { name: "Bellingham", value: 180, color: "#8B5CF6" },
  { name: "Saka",       value: 150, color: "#EF4444" },
  { name: "Foden",      value: 130, color: "#3B82F6" },
  { name: "Yamal",      value: 120, color: "#F59E0B" },
  { name: "Rodri",      value: 120, color: "#0D9488" },
];

export default function AnalyticsPage() {
  const maxGoals = Math.max(...LEAGUE_GOALS.map((l) => l.goals));
  const maxAge   = Math.max(...AGE_DIST.map((a) => a.count));
  const maxNat   = Math.max(...NATIONALITIES.map((n) => n.count));
  const maxVal   = Math.max(...MARKET_VALUES.map((m) => m.value));

  return (
    <div className="relative min-h-screen bg-background">
      <ParticleCanvas />
      <Navbar />

      <div className="relative z-10 pt-24 px-6 max-w-7xl mx-auto pb-20">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <span className="text-xs font-mono text-accent-transfer tracking-[0.3em] uppercase">
            Data Intelligence
          </span>
          <h1
            className="text-4xl font-bold mt-2"
            style={{ fontFamily: "Space Grotesk, sans-serif" }}
          >
            Analytics
          </h1>
          <p className="text-text-secondary mt-2 text-sm">
            Live insights from SPARQL queries on the KickGraph ontology.
          </p>
        </motion.div>

        {/* KPI strip */}
        <ScrollSection>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { label: "Total Goals",  value: 465,  color: "#F59E0B" },
              { label: "Total Assists", value: 249, color: "#8B5CF6" },
              { label: "Combined Value €M", value: 2060, color: "#3B82F6" },
              { label: "RDF Triples",  value: 575,  color: "#00D26A" },
            ].map((kpi) => (
              <motion.div
                key={kpi.label}
                whileHover={{ scale: 1.04 }}
                className="glass-card rounded-2xl p-5 text-center border border-border"
              >
                <div
                  className="text-3xl font-bold mb-1"
                  style={{ color: kpi.color, fontFamily: "Space Grotesk, sans-serif" }}
                >
                  <StatCounter value={kpi.value} suffix="" />
                </div>
                <div className="text-xs text-text-secondary">{kpi.label}</div>
              </motion.div>
            ))}
          </div>
        </ScrollSection>

        <div className="grid md:grid-cols-2 gap-8">

          {/* goals by league */}
          <ScrollSection>
            <div className="glass-card rounded-2xl p-6 border border-border">
              <h3
                className="text-sm font-semibold mb-5"
                style={{ fontFamily: "Space Grotesk, sans-serif" }}
              >
                Goals by League
              </h3>
              <div className="space-y-4">
                {LEAGUE_GOALS.map((l, i) => (
                  <div key={l.league}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-text-secondary">{l.league}</span>
                      <span style={{ color: l.color }} className="font-mono">{l.goals}</span>
                    </div>
                    <div className="h-2 bg-border rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(l.goals / maxGoals) * 100}%` }}
                        transition={{ duration: 1, delay: i * 0.1 }}
                        viewport={{ once: true }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: l.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollSection>

          {/* age distribution */}
          <ScrollSection delay={100}>
            <div className="glass-card rounded-2xl p-6 border border-border">
              <h3
                className="text-sm font-semibold mb-5"
                style={{ fontFamily: "Space Grotesk, sans-serif" }}
              >
                Age Distribution
              </h3>
              <div className="flex items-end gap-3 h-36">
                {AGE_DIST.map((a, i) => (
                  <div key={a.range} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs text-text-secondary font-mono">{a.count}</span>
                    <motion.div
                      initial={{ height: 0 }}
                      whileInView={{ height: `${(a.count / maxAge) * 100}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      viewport={{ once: true }}
                      className="w-full rounded-t-lg"
                      style={{
                        background: "linear-gradient(to top, #3B82F6, #8B5CF6)",
                        minHeight: 4,
                      }}
                    />
                    <span className="text-[10px] text-text-secondary">{a.range}</span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollSection>

          {/* top scorers */}
          <ScrollSection delay={200}>
            <div className="glass-card rounded-2xl p-6 border border-border">
              <h3
                className="text-sm font-semibold mb-5"
                style={{ fontFamily: "Space Grotesk, sans-serif" }}
              >
                Top Scorers
              </h3>
              <div className="space-y-3">
                {TOP_SCORERS.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-3">
                    <span className="text-xs text-text-secondary/40 w-4 font-mono">{i + 1}</span>
                    <span className="text-xs text-text-secondary flex-1">{s.name}</span>
                    <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(s.goals / 31) * 100}%` }}
                        transition={{ duration: 0.8, delay: i * 0.07 }}
                        viewport={{ once: true }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                    </div>
                    <span
                      className="text-xs font-mono w-6 text-right"
                      style={{ color: s.color }}
                    >
                      {s.goals}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollSection>

          {/* nationality breakdown */}
          <ScrollSection delay={300}>
            <div className="glass-card rounded-2xl p-6 border border-border">
              <h3
                className="text-sm font-semibold mb-5"
                style={{ fontFamily: "Space Grotesk, sans-serif" }}
              >
                Nationality Breakdown
              </h3>
              <div className="space-y-3">
                {NATIONALITIES.map((n, i) => (
                  <div key={n.nation} className="flex items-center gap-3">
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: n.color }}
                    />
                    <span className="text-xs text-text-secondary w-20">{n.nation}</span>
                    <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(n.count / maxNat) * 100}%` }}
                        transition={{ duration: 0.8, delay: i * 0.07 }}
                        viewport={{ once: true }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: n.color }}
                      />
                    </div>
                    <span className="text-xs font-mono w-4 text-right" style={{ color: n.color }}>
                      {n.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollSection>

          {/* market values — full width */}
          <ScrollSection delay={100} className="md:col-span-2">
            <div className="glass-card rounded-2xl p-6 border border-border">
              <h3
                className="text-sm font-semibold mb-6"
                style={{ fontFamily: "Space Grotesk, sans-serif" }}
              >
                Market Values (€M)
              </h3>
              <div className="flex items-end gap-4 h-40">
                {MARKET_VALUES.map((m, i) => (
                  <div key={m.name} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs font-mono" style={{ color: m.color }}>
                      {m.value}
                    </span>
                    <motion.div
                      initial={{ height: 0 }}
                      whileInView={{ height: `${(m.value / maxVal) * 100}%` }}
                      transition={{ duration: 1, delay: i * 0.08 }}
                      viewport={{ once: true }}
                      className="w-full rounded-t-lg"
                      style={{
                        background: `linear-gradient(to top, ${m.color}cc, ${m.color}44)`,
                        minHeight:  4,
                      }}
                    />
                    <span className="text-[9px] text-text-secondary text-center leading-tight">
                      {m.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollSection>

        </div>
      </div>
    </div>
  );
}
