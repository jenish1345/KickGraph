"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import ParticleCanvas from "@/components/ParticleCanvas";
import { Play, Copy, RotateCcw } from "lucide-react";

const PRESET_QUERIES = [
  {
    label: "PL Strikers",
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?playerName ?position ?clubName ?goals ?assists
WHERE {
  ?player a kg:Player ;
          kg:playerName  ?playerName ;
          kg:position    ?position ;
          kg:goals       ?goals ;
          kg:assists     ?assists ;
          kg:playsFor    ?club .
  ?club   kg:clubName    ?clubName ;
          kg:competesIn  ?league .
  ?league kg:leagueName  "Premier League" .
  FILTER(LCASE(?position) IN ("striker", "forward"))
}
ORDER BY DESC(?goals)`,
    results: [
      { playerName: "Erling Haaland", position: "Striker", clubName: "Manchester City", goals: "31", assists: "5" },
      { playerName: "Mohamed Salah", position: "Forward", clubName: "Liverpool FC", goals: "27", assists: "14" },
      { playerName: "Cody Gakpo", position: "Striker", clubName: "Liverpool FC", goals: "23", assists: "6" },
      { playerName: "Bukayo Saka", position: "Forward", clubName: "Arsenal FC", goals: "18", assists: "14" },
      { playerName: "Nicolas Jackson", position: "Striker", clubName: "Chelsea FC", goals: "17", assists: "7" },
    ],
  },
  {
    label: "Managers > 50",
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?clubName ?managerName ?age ?leagueName
WHERE {
  ?club    a kg:Club ;
           kg:clubName   ?clubName ;
           kg:managedBy  ?manager ;
           kg:competesIn ?league .
  ?manager kg:managerName ?managerName ;
           kg:age         ?age .
  ?league  kg:leagueName  ?leagueName .
  FILTER(?age > 50)
}
ORDER BY DESC(?age)`,
    results: [
      { clubName: "Real Madrid", managerName: "Carlo Ancelotti", age: "65", leagueName: "La Liga" },
      { clubName: "FC Barcelona", managerName: "Hansi Flick", age: "59", leagueName: "La Liga" },
      { clubName: "Atlético Madrid", managerName: "Diego Simeone", age: "54", leagueName: "La Liga" },
      { clubName: "Paris Saint-Germain", managerName: "Luis Enrique", age: "54", leagueName: "Ligue 1" },
      { clubName: "Manchester City", managerName: "Pep Guardiola", age: "53", leagueName: "Premier League" },
    ],
  },
  {
    label: "20+ Goals",
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?playerName ?goals ?assists ?clubName ?leagueName
WHERE {
  ?player a kg:Player ;
          kg:playerName ?playerName ;
          kg:goals      ?goals ;
          kg:assists    ?assists ;
          kg:playsFor   ?club .
  ?club   kg:clubName   ?clubName ;
          kg:competesIn ?league .
  ?league kg:leagueName ?leagueName .
  FILTER(?goals > 20)
}
ORDER BY DESC(?goals)`,
    results: [
      { playerName: "Erling Haaland", goals: "31", assists: "5", clubName: "Manchester City", leagueName: "Premier League" },
      { playerName: "Harry Kane", goals: "30", assists: "9", clubName: "Bayern Munich", leagueName: "Bundesliga" },
      { playerName: "Kylian Mbappé", goals: "28", assists: "8", clubName: "Real Madrid", leagueName: "La Liga" },
      { playerName: "Mohamed Salah", goals: "27", assists: "14", clubName: "Liverpool FC", leagueName: "Premier League" },
      { playerName: "Lautaro Martínez", goals: "25", assists: "8", clubName: "Inter Milan", leagueName: "Serie A" },
    ],
  },
  {
    label: "Big Transfers",
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?playerName ?transferFee ?fromClub ?toClub ?year
WHERE {
  ?transfer a kg:Transfer ;
            kg:involvesPlayer ?player ;
            kg:transferFee    ?transferFee ;
            kg:transferredFrom ?from ;
            kg:transferredTo   ?to ;
            kg:transferYear    ?year .
  ?player kg:playerName ?playerName .
  ?from   kg:clubName   ?fromClub .
  ?to     kg:clubName   ?toClub .
  FILTER(?transferFee > 80)
}
ORDER BY DESC(?transferFee)`,
    results: [
      { playerName: "Vinícius Jr.", transferFee: "200.0", fromClub: "Real Madrid", toClub: "Real Madrid", year: "2024" },
      { playerName: "Jude Bellingham", transferFee: "103.0", fromClub: "Borussia Dortmund", toClub: "Real Madrid", year: "2023" },
      { playerName: "Harry Kane", transferFee: "100.0", fromClub: "Arsenal FC", toClub: "Bayern Munich", year: "2023" },
    ],
  },
  {
    label: "La Liga Nations",
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?nationName (COUNT(?player) AS ?playerCount)
WHERE {
  ?player a kg:Player ;
          kg:hasNationality ?nation ;
          kg:playsFor       ?club .
  ?club   kg:competesIn     ?league .
  ?league kg:leagueName     "La Liga" .
  ?nation kg:nationName     ?nationName .
}
GROUP BY ?nationName
ORDER BY DESC(?playerCount)`,
    results: [
      { nationName: "Spain", playerCount: "3" },
      { nationName: "France", playerCount: "2" },
      { nationName: "Brazil", playerCount: "2" },
      { nationName: "England", playerCount: "1" },
      { nationName: "Germany", playerCount: "1" },
    ],
  },
];

type SyntaxToken = { text: string; color: string };

function tokenizeSPARQL(query: string): SyntaxToken[][] {
  return query.split("\n").map((line) => {
    const tokens: SyntaxToken[] = [];
    const keywords = /\b(PREFIX|SELECT|WHERE|FILTER|ORDER BY|DESC|ASC|COUNT|GROUP BY|AS|DISTINCT|LIMIT|OFFSET|a)\b/g;
    const prefixed = /kg:[A-Za-z]+/g;
    const vars = /\?[a-zA-Z]+/g;
    const strings = /"[^"]*"/g;
    const comments = /#.*/g;

    let last = 0;
    const allMatches: { index: number; length: number; type: string; text: string }[] = [];

    const addMatches = (re: RegExp, type: string) => {
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(line)) !== null) {
        allMatches.push({ index: m.index, length: m[0].length, type, text: m[0] });
      }
    };

    addMatches(keywords, "keyword");
    addMatches(prefixed, "prefixed");
    addMatches(vars, "variable");
    addMatches(strings, "string");
    addMatches(comments, "comment");

    allMatches.sort((a, b) => a.index - b.index);
    const used = new Set<number>();
    const final: typeof allMatches = [];
    for (const m of allMatches) {
      let overlap = false;
      for (let i = m.index; i < m.index + m.length; i++) {
        if (used.has(i)) { overlap = true; break; }
      }
      if (!overlap) {
        final.push(m);
        for (let i = m.index; i < m.index + m.length; i++) used.add(i);
      }
    }

    final.sort((a, b) => a.index - b.index);
    last = 0;
    for (const m of final) {
      if (m.index > last) tokens.push({ text: line.slice(last, m.index), color: "#9BA8B4" });
      const colorMap: Record<string, string> = {
        keyword: "#8B5CF6", prefixed: "#3B82F6", variable: "#F59E0B",
        string: "#00D26A", comment: "#4B5563",
      };
      tokens.push({ text: m.text, color: colorMap[m.type] || "#9BA8B4" });
      last = m.index + m.length;
    }
    if (last < line.length) tokens.push({ text: line.slice(last), color: "#9BA8B4" });
    return tokens;
  });
}

export default function SPARQLPage() {
  const [activeQuery, setActiveQuery] = useState(0);
  const [running, setRunning] = useState(false);
  const [showResults, setShowResults] = useState(true);
  const [copied, setCopied] = useState(false);

  const q = PRESET_QUERIES[activeQuery];
  const lines = tokenizeSPARQL(q.sparql);

  const runQuery = () => {
    setRunning(true);
    setShowResults(false);
    setTimeout(() => {
      setRunning(false);
      setShowResults(true);
    }, 1200);
  };

  const copyQuery = () => {
    navigator.clipboard.writeText(q.sparql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cols = q.results.length > 0 ? Object.keys(q.results[0]) : [];

  return (
    <div className="relative min-h-screen bg-background">
      <ParticleCanvas />
      <Navbar />
      <div className="relative z-10 pt-24 px-6 max-w-7xl mx-auto pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <span className="text-xs font-mono text-accent-ai tracking-[0.3em] uppercase">Semantic Query Engine</span>
          <h1 className="text-4xl font-bold mt-2" style={{ fontFamily: "Space Grotesk, sans-serif" }}>SPARQL Playground</h1>
          <p className="text-text-secondary mt-2">Write, execute, and explore SPARQL queries against the KickGraph ontology.</p>
        </motion.div>

        {/* Preset tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {PRESET_QUERIES.map((pq, i) => (
            <button key={pq.label} onClick={() => { setActiveQuery(i); setShowResults(true); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                activeQuery === i ? "border-accent-ai bg-accent-ai/10 text-accent-ai" : "border-border text-text-secondary hover:border-border/80 hover:text-text-primary"
              }`}>
              {pq.label}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Editor */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-accent-warning/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-accent-success/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-accent-graph/60" />
                <span className="ml-2 text-xs text-text-secondary font-mono">query.sparql</span>
              </div>
              <div className="flex gap-2">
                <button onClick={copyQuery} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:text-text-primary border border-border hover:border-border/80 transition-all">
                  <Copy size={12} /> {copied ? "Copied!" : "Copy"}
                </button>
                <button onClick={() => setShowResults(true)} className="p-1.5 text-text-secondary hover:text-text-primary border border-border rounded-lg">
                  <RotateCcw size={12} />
                </button>
              </div>
            </div>

            {/* Syntax-highlighted code */}
            <div className="p-4 font-mono text-xs leading-6 overflow-auto max-h-[420px]">
              {lines.map((line, li) => (
                <div key={li} className="flex">
                  <span className="text-text-secondary/30 w-6 text-right mr-4 select-none flex-shrink-0">{li + 1}</span>
                  <span>
                    {line.map((tok, ti) => (
                      <span key={ti} style={{ color: tok.color }}>{tok.text}</span>
                    ))}
                  </span>
                </div>
              ))}
            </div>

            {/* Run button */}
            <div className="px-4 py-3 border-t border-border">
              <button onClick={runQuery}
                className="flex items-center gap-2 px-5 py-2.5 bg-accent-graph hover:bg-accent-graph/90 text-white rounded-xl text-sm font-medium transition-all shadow-glow-blue">
                <Play size={14} className={running ? "animate-spin" : ""} />
                {running ? "Executing..." : "Run Query"}
              </button>
            </div>
          </motion.div>

          {/* Results */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="glass-card rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="text-xs text-text-secondary font-mono">results</span>
              {showResults && (
                <span className="text-xs font-mono text-accent-success">
                  ✓ {q.results.length} rows
                </span>
              )}
            </div>

            {running && (
              <div className="p-8 flex flex-col items-center gap-4">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-8 h-8 border-2 border-accent-graph border-t-transparent rounded-full" />
                <div className="space-y-1 text-center">
                  {["Parsing SPARQL...", "Querying graph...", "Collecting results..."].map((s, i) => (
                    <p key={s} className="text-xs font-mono text-text-secondary">{s}</p>
                  ))}
                </div>
              </div>
            )}

            {showResults && !running && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="overflow-auto max-h-[480px]">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-surface/90 backdrop-blur-sm">
                    <tr>
                      {cols.map((col) => (
                        <th key={col} className="text-left px-4 py-3 text-text-secondary font-mono border-b border-border capitalize">
                          ?{col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {q.results.map((row, i) => (
                      <motion.tr key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b border-border/30 hover:bg-white/[0.02] transition-colors">
                        {cols.map((col) => (
                          <td key={col} className="px-4 py-3 text-text-primary font-mono">
                            {(row as Record<string, string>)[col]}
                          </td>
                        ))}
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
