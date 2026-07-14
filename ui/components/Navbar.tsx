"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Graph", href: "/graph" },
  { label: "Players", href: "/players" },
  { label: "Clubs", href: "/clubs" },
  { label: "Leagues", href: "/leagues" },
  { label: "Scouting", href: "/scouting" },
  { label: "SPARQL", href: "/sparql" },
  { label: "Analytics", href: "/analytics" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        scrolled
          ? "bg-surface/90 backdrop-blur-md border-b border-border"
          : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7 relative">
            <svg viewBox="0 0 28 28" fill="none" className="w-full h-full">
              <circle cx="14" cy="14" r="6" fill="#3B82F6" className="animate-pulse-glow" />
              <circle cx="14" cy="14" r="12" stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="14" y1="2" x2="26" y2="8" stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.5" />
              <line x1="14" y1="2" x2="2" y2="8" stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.5" />
              <line x1="26" y1="20" x2="14" y2="26" stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.5" />
              <line x1="2" y1="20" x2="14" y2="26" stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.5" />
            </svg>
          </div>
          <span
            className="font-heading font-bold text-lg tracking-wider text-text-primary group-hover:text-accent-graph transition-colors"
            style={{ fontFamily: "Space Grotesk, sans-serif" }}
          >
            KICKGRAPH
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-3 py-1.5 text-sm text-text-secondary hover:text-text-primary hover:bg-white/5 rounded-md transition-all duration-200"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/sparql"
            className="px-4 py-1.5 text-sm border border-border text-text-secondary hover:border-accent-graph hover:text-accent-graph rounded-lg transition-all duration-200"
          >
            SPARQL
          </Link>
          <Link
            href="/ai"
            className="px-4 py-1.5 text-sm bg-accent-graph hover:bg-accent-graph/90 text-white rounded-lg transition-all duration-200 shadow-glow-blue"
          >
            Ask AI
          </Link>
        </div>

        {/* Mobile burger */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden flex flex-col gap-1.5 p-2"
        >
          <span className={cn("block w-5 h-0.5 bg-text-primary transition-all", open && "rotate-45 translate-y-2")} />
          <span className={cn("block w-5 h-0.5 bg-text-primary transition-all", open && "opacity-0")} />
          <span className={cn("block w-5 h-0.5 bg-text-primary transition-all", open && "-rotate-45 -translate-y-2")} />
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-surface border-t border-border px-6 py-4 flex flex-col gap-2">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="py-2 text-sm text-text-secondary hover:text-text-primary border-b border-border/50"
            >
              {l.label}
            </Link>
          ))}
          <Link href="/ai" onClick={() => setOpen(false)} className="mt-2 text-center py-2 bg-accent-graph text-white rounded-lg text-sm">
            Ask AI
          </Link>
        </div>
      )}
    </nav>
  );
}
