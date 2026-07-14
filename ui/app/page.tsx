"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import dynamic from "next/dynamic";
import LoadingScreen from "@/components/LoadingScreen";
import ScrollSection from "@/components/ScrollSection";
import StatCounter from "@/components/StatCounter";
import RDFTriple from "@/components/RDFTriple";
import TypewriterText from "@/components/TypewriterText";
import { NODE_COLORS, STATS } from "@/lib/utils";

const ParticleCanvas = dynamic(() => import("@/components/ParticleCanvas"), { ssr: false });
const HeroGraph = dynamic(() => import("@/components/HeroGraph"), { ssr: false });

const ENTITY_TYPES = [
  { label: "Player", color: NODE_COLORS.player, icon: "⚽" },
  { label: "Club", color: NODE_COLORS.club, icon: "🏟️" },
  { label: "League", color: NODE_COLORS.league, icon: "🏆" },
  { label: "Nation", color: NODE_COLORS.nation, icon: "🌍" },
  { label: "Manager", color: NODE_COLORS.manager, icon: "🎯" },
  { label: "Transfer", color: "#8B5CF6", icon: "💱" },
];

const SILOS = ["CSV", "Excel", "Database", "REST API", "PDF Reports", "Spreadsheets"];

const AI_QUERY_STEPS = [
  "Understanding natural language...",
  "Mapping to ontology concepts...",
  "Generating SPARQL query...",
  "Executing on knowledge graph...",
  "Reasoning over results...",
];

const SPARQL_PREVIEW = `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?name ?goals ?club WHERE {
  ?p a kg:Player ;
     kg:position "Midfielder" ;
     kg:age ?age ;
     kg:goals ?goals ;
     kg:assists ?assists ;
     kg:playsFor ?c .
  ?c kg:competesIn kg:LaLiga ;
     kg:clubName ?club .
  ?p kg:playerName ?name .
  FILTER(?age < 24 && ?assists >= 10)
}`;

export default function HomePage() {
  const [loaded, setLoaded] = useState(false);
  const [aiStep, setAiStep] = useState(0);
  const [sparqlVisible, setSparqlVisible] = useState(false);

  return (
    <>
      <LoadingScreen onComplete={() => setLoaded(true)} />
      <AnimatePresence>
        {loaded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative min-h-screen"
          >
            <ParticleCanvas />

            {/* ── HERO ─────────────────────────────────────────── */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
              {/* Background graph */}
              <div className="absolute inset-0 z-[1]">
                <HeroGraph />
              </div>

              {/* Radial vignette */}
              <div className="absolute inset-0 z-[2] bg-[radial-gradient(ellipse_at_center,transparent_30%,#0B0F14_80%)]" />

              {/* Hero content */}
              <div className="relative z-[3] text-center px-6 max-w-4xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.9 }}
                >
                  <div className="flex items-center justify-center gap-2 mb-8">
                    <div className="h-px w-12 bg-accent-graph/50" />
                    <span className="text-xs font-mono text-accent-graph tracking-[0.3em] uppercase">
                      Semantic Football Intelligence
                    </span>
                    <div className="h-px w-12 bg-accent-graph/50" />
                  </div>

                  <h1
                    className="text-7xl md:text-9xl font-bold tracking-tight mb-4"
                    style={{
                      fontFamily: "Space Grotesk, sans-serif",
                      background: "linear-gradient(135deg, #F4F7FA 30%, #3B82F6 70%, #8B5CF6 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    KICKGRAPH
                  </h1>

                  <p className="text-xl md:text-2xl text-text-secondary mb-12 font-light tracking-wide">
                    Football Intelligence.{" "}
                    <span className="text-accent-graph">Connected.</span>
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/graph">
                      <motion.button
                        whileHover={{ scale: 1.04, boxShadow: "0 0 32px rgba(59,130,246,0.5)" }}
                        whileTap={{ scale: 0.97 }}
                        className="px-8 py-3.5 bg-accent-graph text-white rounded-xl font-medium text-sm tracking-wide shadow-glow-blue"
                      >
                        Explore Platform
                      </motion.button>
                    </Link>
                    <Link href="/ai">
                      <motion.button
                        whileHover={{ scale: 1.04, boxShadow: "0 0 32px rgba(139,92,246,0.4)" }}
                        whileTap={{ scale: 0.97 }}
                        className="px-8 py-3.5 bg-transparent border border-accent-ai text-accent-ai rounded-xl font-medium text-sm tracking-wide"
                      >
                        Ask AI
                      </motion.button>
                    </Link>
                  </div>
                </motion.div>

                {/* Entity type pills */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="flex flex-wrap justify-center gap-2 mt-16"
                >
                  {ENTITY_TYPES.map((e, i) => (
                    <motion.span
                      key={e.label}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.3 + i * 0.1 }}
                      className="px-3 py-1 rounded-full text-xs font-medium border"
                      style={{
                        borderColor: e.color + "50",
                        background: e.color + "12",
                        color: e.color,
                      }}
                    >
                      {e.icon} {e.label}
                    </motion.span>
                  ))}
                </motion.div>
              </div>

              {/* Scroll indicator */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[3] flex flex-col items-center gap-2"
              >
                <span className="text-xs text-text-secondary/50 tracking-widest uppercase">Scroll</span>
                <div className="w-px h-10 bg-gradient-to-b from-text-secondary/40 to-transparent" />
              </motion.div>
            </section>

            {/* ── SECTION 1: PROBLEM ──────────────────────────── */}
            <section className="relative z-[3] py-32 px-6 max-w-6xl mx-auto">
              <ScrollSection>
                <div className="text-center mb-16">
                  <span className="text-xs font-mono text-accent-warning tracking-[0.3em] uppercase">The Problem</span>
                  <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                    Football data lives in silos.
                  </h2>
                  <p className="text-text-secondary max-w-xl mx-auto">
                    Clubs, scouts, and analysts waste hours manually joining disconnected data sources that speak different languages.
                  </p>
                </div>
              </ScrollSection>

              <ScrollSection delay={200}>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {SILOS.map((silo, i) => (
                    <motion.div
                      key={silo}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      viewport={{ once: true }}
                      whileHover={{ y: -4, borderColor: "#EF4444" }}
                      className="glass-card rounded-xl p-5 flex flex-col items-center gap-3 border border-border cursor-default"
                    >
                      <div className="w-10 h-10 rounded-lg bg-accent-warning/10 border border-accent-warning/20 flex items-center justify-center">
                        <span className="text-accent-warning text-lg">
                          {["📊", "📋", "🗄️", "🔌", "📄", "📈"][i]}
                        </span>
                      </div>
                      <span className="text-sm font-medium">{silo}</span>
                      <div className="w-full h-1 rounded-full bg-accent-warning/20" />
                      <span className="text-xs text-text-secondary text-center">Isolated. Incompatible.</span>
                    </motion.div>
                  ))}
                </div>
              </ScrollSection>
            </section>

            {/* ── SECTION 2: TRANSFORMATION ───────────────────── */}
            <section className="relative z-[3] py-32 px-6 bg-gradient-to-b from-transparent via-surface/30 to-transparent">
              <div className="max-w-5xl mx-auto text-center">
                <ScrollSection>
                  <span className="text-xs font-mono text-accent-graph tracking-[0.3em] uppercase">The Transformation</span>
                  <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                    Every relationship matters.
                  </h2>
                </ScrollSection>

                <ScrollSection delay={200}>
                  <div className="relative mt-12">
                    {/* Silos converging */}
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-8">
                      {SILOS.map((s, i) => (
                        <motion.div
                          key={s}
                          initial={{ opacity: 0, scale: 0.8 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.1, duration: 0.4 }}
                          viewport={{ once: true }}
                          className="h-12 rounded-lg border border-border/50 flex items-center justify-center text-xs text-text-secondary"
                          style={{ background: "rgba(59,130,246,0.05)" }}
                        >
                          {s}
                        </motion.div>
                      ))}
                    </div>

                    {/* Arrow */}
                    <motion.div
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      transition={{ duration: 0.6, delay: 0.6 }}
                      viewport={{ once: true }}
                      className="flex justify-center mb-8"
                    >
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-px h-12 bg-gradient-to-b from-accent-graph to-accent-ai" />
                        <span className="text-xs text-accent-graph font-mono">RDF + OWL</span>
                        <div className="w-px h-12 bg-gradient-to-b from-accent-ai to-accent-success" />
                      </div>
                    </motion.div>

                    {/* Result: Knowledge Graph */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1, duration: 0.6 }}
                      viewport={{ once: true }}
                      className="gradient-border p-8 text-center"
                    >
                      <div className="text-4xl mb-3">🕸️</div>
                      <h3 className="text-2xl font-bold text-accent-graph mb-2" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                        One Unified Knowledge Graph
                      </h3>
                      <p className="text-text-secondary text-sm">575 RDF triples. Every entity connected. Every relationship typed.</p>
                    </motion.div>
                  </div>
                </ScrollSection>
              </div>
            </section>

            {/* ── SECTION 3: SEMANTIC WEB ──────────────────────── */}
            <section className="relative z-[3] py-32 px-6 max-w-6xl mx-auto">
              <ScrollSection>
                <div className="text-center mb-16">
                  <span className="text-xs font-mono text-accent-ai tracking-[0.3em] uppercase">Semantic Web</span>
                  <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-4" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                    RDF. OWL. SPARQL.
                  </h2>
                  <p className="text-text-secondary max-w-xl mx-auto">
                    KickGraph speaks the language of the Semantic Web. Every fact is a triple. Every relationship is a query.
                  </p>
                </div>
              </ScrollSection>

              <ScrollSection delay={200}>
                <div className="grid md:grid-cols-3 gap-6 mb-16">
                  {[
                    { label: "RDF", color: "#3B82F6", desc: "Resource Description Framework. Every football fact expressed as Subject → Predicate → Object triples.", icon: "🔗" },
                    { label: "OWL", color: "#8B5CF6", desc: "Web Ontology Language. Defines classes, properties, and logical axioms. Enables automated reasoning.", icon: "🦉" },
                    { label: "SPARQL", color: "#F59E0B", desc: "Semantic query language. Ask any question across the graph in one expressive query.", icon: "⚡" },
                  ].map((tech, i) => (
                    <motion.div
                      key={tech.label}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.15 }}
                      viewport={{ once: true }}
                      whileHover={{ y: -6, boxShadow: `0 0 30px ${tech.color}30` }}
                      className="glass-card rounded-2xl p-6 border border-border"
                    >
                      <div className="text-3xl mb-4">{tech.icon}</div>
                      <h3 className="text-2xl font-bold mb-3" style={{ color: tech.color, fontFamily: "Space Grotesk, sans-serif" }}>{tech.label}</h3>
                      <p className="text-text-secondary text-sm leading-relaxed">{tech.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </ScrollSection>

              {/* RDF Triples visual */}
              <ScrollSection delay={400}>
                <div className="glass-card rounded-2xl p-8 border border-border space-y-4">
                  <h4 className="text-sm font-mono text-text-secondary mb-6 uppercase tracking-widest">Live RDF Triples</h4>
                  <RDFTriple subject="kg:Haaland" predicate="playsFor" object="kg:ManchesterCity" delay={0} subjectColor="#3B82F6" objectColor="#0D9488" />
                  <RDFTriple subject="kg:ManchesterCity" predicate="competesIn" object="kg:PremierLeague" delay={0.1} subjectColor="#0D9488" objectColor="#F59E0B" />
                  <RDFTriple subject="kg:Haaland" predicate="hasNationality" object="kg:Norway" delay={0.2} subjectColor="#3B82F6" objectColor="#22C55E" />
                  <RDFTriple subject="kg:ManchesterCity" predicate="managedBy" object="kg:PepGuardiola" delay={0.3} subjectColor="#0D9488" objectColor="#EF4444" />
                  <RDFTriple subject="kg:PremierLeague" predicate="belongsTo" object="kg:England" delay={0.4} subjectColor="#F59E0B" objectColor="#22C55E" />
                </div>
              </ScrollSection>
            </section>

            {/* ── SECTION 4: AI ASSISTANT ──────────────────────── */}
            <section className="relative z-[3] py-32 px-6 bg-gradient-to-b from-transparent via-surface/20 to-transparent">
              <div className="max-w-5xl mx-auto">
                <ScrollSection>
                  <div className="text-center mb-16">
                    <span className="text-xs font-mono text-accent-ai tracking-[0.3em] uppercase">AI Assistant</span>
                    <h2 className="text-4xl md:text-5xl font-bold mt-4" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                      Ask in plain English.
                    </h2>
                    <p className="text-text-secondary mt-4 max-w-xl mx-auto">
                      KickGraph AI converts your question into SPARQL, executes it on the graph, and explains the answer.
                    </p>
                  </div>
                </ScrollSection>

                <ScrollSection delay={200}>
                  <div className="gradient-border p-6 rounded-2xl max-w-2xl mx-auto">
                    {/* User query */}
                    <div className="flex gap-3 mb-6">
                      <div className="w-8 h-8 rounded-full bg-accent-graph/20 border border-accent-graph/30 flex items-center justify-center text-xs flex-shrink-0">You</div>
                      <div className="bg-accent-graph/10 border border-accent-graph/20 rounded-xl px-4 py-3 text-sm">
                        Find midfielders under 24 in La Liga with 10+ assists
                      </div>
                    </div>

                    {/* AI response steps */}
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent-ai/20 border border-accent-ai/30 flex items-center justify-center text-xs flex-shrink-0 text-accent-ai">AI</div>
                      <div className="flex-1 space-y-3">
                        <TypewriterText
                          lines={AI_QUERY_STEPS}
                          speed={30}
                          className="text-xs font-mono text-text-secondary space-y-1"
                          onComplete={() => setSparqlVisible(true)}
                        />
                        {sparqlVisible && (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="mt-4"
                          >
                            <div className="text-xs text-accent-ai font-mono mb-2">Generated SPARQL:</div>
                            <pre className="text-xs font-mono text-text-secondary bg-background/60 rounded-lg p-4 overflow-x-auto border border-border/50 leading-relaxed">
                              {SPARQL_PREVIEW}
                            </pre>
                            <div className="mt-4 p-4 bg-accent-success/10 border border-accent-success/20 rounded-xl text-sm text-accent-success">
                              ✓ Found: Lamine Yamal (17, Barcelona, 18 assists), Pedri (22, Barcelona, 12 assists)
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </div>
                </ScrollSection>
              </div>
            </section>

            {/* ── SECTION 5: STATS ──────────────────────────────── */}
            <section className="relative z-[3] py-32 px-6 max-w-6xl mx-auto">
              <ScrollSection>
                <div className="text-center mb-16">
                  <span className="text-xs font-mono text-accent-success tracking-[0.3em] uppercase">Graph Scale</span>
                  <h2 className="text-4xl md:text-5xl font-bold mt-4" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                    Built for real football data.
                  </h2>
                </div>
              </ScrollSection>

              <ScrollSection delay={200}>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {STATS.map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      viewport={{ once: true }}
                      whileHover={{ scale: 1.04, borderColor: "#3B82F6" }}
                      className="glass-card rounded-2xl p-6 text-center border border-border cursor-default"
                    >
                      <div className="text-4xl font-bold text-accent-graph mb-2" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                        <StatCounter value={stat.value} suffix={stat.suffix} />
                      </div>
                      <div className="text-sm text-text-secondary">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>
              </ScrollSection>
            </section>

            {/* ── SECTION 6: FEATURE GRID ──────────────────────── */}
            <section className="relative z-[3] py-32 px-6 max-w-6xl mx-auto">
              <ScrollSection>
                <div className="text-center mb-16">
                  <span className="text-xs font-mono text-accent-transfer tracking-[0.3em] uppercase">Platform Features</span>
                  <h2 className="text-4xl md:text-5xl font-bold mt-4" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                    Everything. Connected.
                  </h2>
                </div>
              </ScrollSection>

              <ScrollSection delay={200}>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[
                    { icon: "🕸️", title: "Graph Explorer", desc: "Interactive Cytoscape graph. Pan, zoom, expand, filter by entity type.", href: "/graph", color: "#3B82F6" },
                    { icon: "👤", title: "Player Profiles", desc: "Full stats, transfer timeline, nationality, and connected knowledge graph.", href: "/players", color: "#0D9488" },
                    { icon: "🏟️", title: "Club Pages", desc: "Squad overview, manager, league, transfer activity, and performance.", href: "/clubs", color: "#F59E0B" },
                    { icon: "🔭", title: "Scouting Engine", desc: "Filter by age, position, nationality, goals, assists, market value.", href: "/scouting", color: "#22C55E" },
                    { icon: "⚡", title: "SPARQL Playground", desc: "Professional editor with syntax highlighting, autocomplete, and graph results.", href: "/sparql", color: "#8B5CF6" },
                    { icon: "📊", title: "Analytics", desc: "Animated dashboards. Market values, age distributions, nationality maps.", href: "/analytics", color: "#EF4444" },
                  ].map((f, i) => (
                    <motion.a
                      key={f.title}
                      href={f.href}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      viewport={{ once: true }}
                      whileHover={{ y: -6, boxShadow: `0 8px 40px ${f.color}25` }}
                      className="glass-card rounded-2xl p-6 border border-border group block cursor-pointer"
                    >
                      <div className="text-3xl mb-4">{f.icon}</div>
                      <h3 className="text-lg font-semibold mb-2 group-hover:text-accent-graph transition-colors" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                        {f.title}
                      </h3>
                      <p className="text-text-secondary text-sm leading-relaxed">{f.desc}</p>
                      <div className="mt-4 flex items-center gap-1 text-xs font-mono" style={{ color: f.color }}>
                        Explore <span>→</span>
                      </div>
                    </motion.a>
                  ))}
                </div>
              </ScrollSection>
            </section>

            {/* ── FOOTER ───────────────────────────────────────── */}
            <footer className="relative z-[3] border-t border-border py-16 px-6">
              <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <div className="text-2xl font-bold tracking-wider mb-1" style={{ fontFamily: "Space Grotesk, sans-serif" }}>KICKGRAPH</div>
                  <div className="text-xs text-text-secondary font-mono">Football Intelligence. Connected.</div>
                </div>
                <div className="flex flex-wrap gap-6 text-sm text-text-secondary">
                  {["/graph", "/players", "/clubs", "/scouting", "/sparql", "/analytics", "/ai"].map((href) => (
                    <Link key={href} href={href} className="hover:text-text-primary transition-colors capitalize">
                      {href.replace("/", "")}
                    </Link>
                  ))}
                </div>
                <div className="text-xs text-text-secondary font-mono text-center">
                  <div>OWL 2 DL · RDF · SPARQL</div>
                  <div className="mt-1 text-text-secondary/40">v1.0.0</div>
                </div>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
