"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import ParticleCanvas from "@/components/ParticleCanvas";
import { Send } from "lucide-react";

const PRESET_QUESTIONS = [
  "Find midfielders under 24 in La Liga with 10+ assists",
  "Which Premier League strikers have 20+ goals?",
  "Show me clubs managed by someone over 50",
  "Who transferred for more than €80 million?",
  "Which nation dominates La Liga?",
];

const QUERY_RESPONSES: Record<string, { sparql: string; result: string; explanation: string }> = {
  "Find midfielders under 24 in La Liga with 10+ assists": {
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?name ?age ?assists ?club WHERE {
  ?p a kg:Player ; kg:position "Midfielder" ;
     kg:age ?age ; kg:assists ?assists ;
     kg:playsFor ?c ; kg:playerName ?name .
  ?c kg:competesIn kg:LaLiga ; kg:clubName ?club .
  FILTER(?age < 24 && ?assists >= 10)
}`,
    result: "Lamine Yamal (17, 18 assists, FC Barcelona)\nPedri (22, 12 assists, FC Barcelona)",
    explanation: "Found 2 midfielders under 24 in La Liga with 10+ assists. Lamine Yamal leads with an exceptional 18 assists at just 17 years old.",
  },
  "Which Premier League strikers have 20+ goals?": {
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?name ?goals ?club WHERE {
  ?p a kg:Player ;
     kg:position ?pos ; kg:goals ?goals ;
     kg:playsFor ?c ; kg:playerName ?name .
  ?c kg:competesIn kg:PremierLeague ; kg:clubName ?club .
  FILTER(?goals > 20 && LCASE(?pos) IN ("striker","forward"))
}`,
    result: "Erling Haaland (31 goals, Manchester City)\nMohamed Salah (27 goals, Liverpool FC)\nCody Gakpo (23 goals, Liverpool FC)",
    explanation: "3 Premier League strikers/forwards scored 20+ goals. Haaland leads with 31 — a remarkable season tally.",
  },
  "Show me clubs managed by someone over 50": {
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?club ?manager ?age ?league WHERE {
  ?c a kg:Club ; kg:clubName ?club ;
     kg:managedBy ?m ; kg:competesIn ?l .
  ?m kg:managerName ?manager ; kg:age ?age .
  ?l kg:leagueName ?league .
  FILTER(?age > 50)
} ORDER BY DESC(?age)`,
    result: "Real Madrid — Carlo Ancelotti (65)\nFC Barcelona — Hansi Flick (59)\nAtlético Madrid — Diego Simeone (54)\nPSG — Luis Enrique (54)\nManchester City — Pep Guardiola (53)",
    explanation: "5 clubs in the dataset are managed by coaches over 50. Ancelotti is the oldest at 65 — and still winning.",
  },
  "Who transferred for more than €80 million?": {
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?player ?fee ?from ?to ?year WHERE {
  ?t a kg:Transfer ; kg:transferFee ?fee ;
     kg:involvesPlayer ?p ; kg:transferredFrom ?f ;
     kg:transferredTo ?to_c ; kg:transferYear ?year .
  ?p kg:playerName ?player .
  ?f kg:clubName ?from . ?to_c kg:clubName ?to .
  FILTER(?fee > 80)
} ORDER BY DESC(?fee)`,
    result: "Vinícius Jr. — €200M contract (Real Madrid, 2024)\nJude Bellingham — €103M (Dortmund → Real Madrid, 2023)\nHarry Kane — €100M (Arsenal → Bayern Munich, 2023)",
    explanation: "3 transfers exceeded €80M. The Bellingham and Kane deals represent two of the biggest moves in recent seasons.",
  },
  "Which nation dominates La Liga?": {
    sparql: `PREFIX kg: <http://kickgraph.io/ontology#>
SELECT ?nation (COUNT(?p) AS ?count) WHERE {
  ?p a kg:Player ; kg:hasNationality ?n ; kg:playsFor ?c .
  ?c kg:competesIn kg:LaLiga .
  ?n kg:nationName ?nation .
} GROUP BY ?nation ORDER BY DESC(?count)`,
    result: "Spain — 3 players\nFrance — 2 players\nBrazil — 2 players\nEngland — 1 player\nGermany — 1 player",
    explanation: "Spain leads La Liga with 3 players in the dataset, followed by France and Brazil with 2 each. Spanish football continues to dominate its own league.",
  },
};

type MessageRole = "user" | "ai";
interface Message {
  role: MessageRole;
  content: string;
  sparql?: string;
  result?: string;
  explanation?: string;
  loading?: boolean;
}

const AI_STAGES = [
  "Understanding...",
  "Mapping to ontology...",
  "Generating SPARQL...",
  "Executing query...",
  "Reasoning...",
];

export default function AIPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      content: "I'm KickGraph AI. Ask me anything about players, clubs, leagues, transfers, or managers — in plain English. I'll convert your question to SPARQL and query the knowledge graph.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const question = text.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: question }]);
    setLoading(true);
    setStage(0);

    // Simulate staged AI processing
    for (let i = 0; i < AI_STAGES.length; i++) {
      await new Promise((r) => setTimeout(r, 500));
      setStage(i + 1);
    }

    await new Promise((r) => setTimeout(r, 400));
    const resp = QUERY_RESPONSES[question];
    setMessages((m) => [
      ...m,
      resp
        ? {
            role: "ai",
            content: resp.explanation,
            sparql: resp.sparql,
            result: resp.result,
          }
        : {
            role: "ai",
            content: `I can answer questions about football players, clubs, leagues, and transfers in the KickGraph ontology. Try one of the suggested questions below.`,
          },
    ]);
    setLoading(false);
    setStage(0);
  };

  return (
    <div className="relative min-h-screen bg-background flex flex-col">
      <ParticleCanvas />
      <Navbar />
      <div className="relative z-10 pt-16 flex flex-col h-screen">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex-shrink-0">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent-ai/20 border border-accent-ai/30 flex items-center justify-center">
              <span className="text-xs text-accent-ai font-bold">AI</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold" style={{ fontFamily: "Space Grotesk, sans-serif" }}>KickGraph AI</h1>
              <p className="text-xs text-text-secondary font-mono">Natural language → SPARQL → Knowledge Graph</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((msg, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "ai" && (
                  <div className="w-8 h-8 rounded-full bg-accent-ai/20 border border-accent-ai/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[10px] text-accent-ai font-bold">AI</span>
                  </div>
                )}
                <div className={`max-w-[80%] space-y-3 ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col`}>
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-accent-graph/20 border border-accent-graph/30 text-text-primary"
                      : "bg-surface border border-border text-text-primary"
                  }`}>
                    {msg.content}
                  </div>
                  {msg.sparql && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="w-full">
                      <div className="text-xs text-accent-ai font-mono mb-1">Generated SPARQL:</div>
                      <pre className="text-xs font-mono text-text-secondary bg-background rounded-xl p-4 border border-border overflow-x-auto leading-5">{msg.sparql}</pre>
                    </motion.div>
                  )}
                  {msg.result && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                      className="w-full bg-accent-success/10 border border-accent-success/20 rounded-xl p-4">
                      <div className="text-xs text-accent-success font-mono mb-2">Results:</div>
                      <pre className="text-xs text-text-primary font-mono whitespace-pre-wrap">{msg.result}</pre>
                    </motion.div>
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-accent-graph/20 border border-accent-graph/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[10px] text-accent-graph font-bold">You</span>
                  </div>
                )}
              </motion.div>
            ))}

            {/* Loading state */}
            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-accent-ai/20 border border-accent-ai/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-[10px] text-accent-ai font-bold">AI</span>
                </div>
                <div className="bg-surface border border-border rounded-2xl px-4 py-3 space-y-1">
                  {AI_STAGES.map((s, i) => (
                    <div key={s} className={`flex items-center gap-2 text-xs font-mono transition-colors duration-300 ${i < stage ? "text-accent-success" : i === stage - 1 ? "text-accent-graph" : "text-text-secondary/30"}`}>
                      <span>{i < stage ? "✓" : i === stage - 1 ? "›" : "·"}</span>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Suggested questions */}
        <div className="px-6 py-3 border-t border-border/50 flex-shrink-0">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {PRESET_QUESTIONS.map((q) => (
                <button key={q} onClick={() => sendMessage(q)}
                  className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs text-text-secondary border border-border hover:border-accent-ai hover:text-accent-ai transition-all whitespace-nowrap">
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Input */}
        <div className="px-6 py-4 border-t border-border flex-shrink-0">
          <div className="max-w-4xl mx-auto flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
              placeholder="Ask anything about football..."
              className="flex-1 bg-surface border border-border rounded-xl px-4 py-3 text-sm outline-none text-text-primary placeholder-text-secondary focus:border-accent-ai transition-colors"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              className="px-4 py-3 bg-accent-ai hover:bg-accent-ai/90 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-glow-purple"
            >
              <Send size={16} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
