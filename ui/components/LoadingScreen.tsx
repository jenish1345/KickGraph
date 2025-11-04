"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const STEPS = [
  "Loading RDF Triples...",
  "Initializing Ontology...",
  "Connecting Entities...",
  "Starting SPARQL Endpoint...",
  "Knowledge Graph Ready.",
];

interface Props {
  onComplete: () => void
}

export default function LoadingScreen({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (step < STEPS.length - 1) {
      const t = setTimeout(() => setStep((s) => s + 1), 550);
      return () => clearTimeout(t);
    }

    // last step — wait a beat then fade out
    const t = setTimeout(() => {
      setDone(true);
      setTimeout(onComplete, 600);
    }, 800);
    return () => clearTimeout(t);
  }, [step, onComplete]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center gap-8"
        >
          {/* logo ring */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1,   opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
              <circle cx="36" cy="36" r="16" fill="#3B82F6" opacity="0.9" />
              <circle cx="36" cy="36" r="30" stroke="#3B82F6" strokeWidth="1" opacity="0.3" />
              <circle cx="36" cy="36" r="34" stroke="#3B82F6" strokeWidth="0.5" opacity="0.15" />
              {[0, 60, 120, 180, 240, 300].map((deg, i) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <line
                    key={i}
                    x1="36" y1="36"
                    x2={36 + 34 * Math.cos(rad)}
                    y2={36 + 34 * Math.sin(rad)}
                    stroke="#3B82F6"
                    strokeWidth="1"
                    opacity="0.3"
                  />
                );
              })}
            </svg>

            {/* spinning orbit arc */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0"
            >
              <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
                <circle
                  cx="36" cy="36" r="30"
                  stroke="url(#g)"
                  strokeWidth="1.5"
                  strokeDasharray="20 160"
                />
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="72" y2="72">
                    <stop stopColor="#3B82F6" />
                    <stop offset="1" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>
          </motion.div>

          {/* step list */}
          <div className="flex flex-col gap-2 min-w-[260px]">
            {STEPS.map((s, i) => {
              const past    = i < step;
              const current = i === step;
              const future  = i > step;

              return (
                <motion.div
                  key={s}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: future ? 0.2 : 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="flex items-center gap-3"
                >
                  <div
                    className="w-1.5 h-1.5 rounded-full transition-colors duration-300"
                    style={{
                      backgroundColor: past
                        ? "#00D26A"
                        : current
                        ? "#3B82F6"
                        : "#2A3441",
                    }}
                  />
                  <span
                    className="text-sm font-mono transition-colors duration-300"
                    style={{
                      fontFamily: "JetBrains Mono, monospace",
                      color: i === STEPS.length - 1 && !future
                        ? "#00D26A"
                        : future
                        ? "#9BA8B4"
                        : "#F4F7FA",
                    }}
                  >
                    {s}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
