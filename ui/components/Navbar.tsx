"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

// TODO: maybe pull this from a config file later
const NAV_LINKS = [
  { label: "Graph",     href: "/graph" },
  { label: "Players",   href: "/players" },
  { label: "Clubs",     href: "/clubs" },
  { label: "Leagues",   href: "/leagues" },
  { label: "Scouting",  href: "/scouting" },
  { label: "SPARQL",    href: "/sparql" },
  { label: "Analytics", href: "/analytics" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        scrolled ? "bg-surface/90 backdrop-blur-md border-b border-border" : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7">
            <svg viewBox="0 0 28 28" fill="none" className="w-full h-full">
              <circle cx="14" cy="14" r="6" fill="#3B82F6" />
              <circle cx="14" cy="14" r="12" stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="14" y1="2"  x2="26" y2="8"  stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.5" />
              <line x1="14" y1="2"  x2="2"  y2="8"  stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.5" />
              <line x1="26" y1="20" x2="14" y2="26" stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.5" />
              <line x1="2"  y1="20" x2="14" y2="26" stroke="#3B82F6" strokeWidth="1" strokeOpacity="0.5" />
            </svg>
          </div>
          <span
            className="font-bold text-lg tracking-wider text-text-primary group-hover:text-accent-graph transition-colors"
            style={{ fontFamily: "Space Grotesk, sans-serif" }}
          >
            KICKGRAPH
          </span>
        </Link>

        {/* desktop nav links */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-1.5 text-sm text-text-secondary hover:text-text-primary hover:bg-white/5 rounded-md transition-all duration-200"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* right side CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/sparql"
            className="px-4 py-1.5 text-sm border border-border text-text-secondary hover:border-accent-graph hover:text-accent-graph rounded-lg transition-all duration-200"
          >
            SPARQL
          </Link>
          <Link
            href="/ai"
            className="px-4 py-1.5 text-sm bg-accent-graph hover:bg-accent-graph/90 text-white rounded-lg transition-all shadow-glow-blue"
          >
            Ask AI
          </Link>
        </div>

        {/* hamburger — mobile only */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          className="md:hidden flex flex-col gap-1.5 p-2"
        >
          <span className={cn("block w-5 h-0.5 bg-text-primary transition-all", mobileOpen && "rotate-45 translate-y-2")} />
          <span className={cn("block w-5 h-0.5 bg-text-primary transition-all", mobileOpen && "opacity-0")} />
          <span className={cn("block w-5 h-0.5 bg-text-primary transition-all", mobileOpen && "-rotate-45 -translate-y-2")} />
        </button>
      </div>

      {/* mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden bg-surface border-t border-border px-6 py-4 flex flex-col gap-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm text-text-secondary hover:text-text-primary border-b border-border/50"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/ai"
            onClick={() => setMobileOpen(false)}
            className="mt-2 text-center py-2 bg-accent-graph text-white rounded-lg text-sm"
          >
            Ask AI
          </Link>
        </div>
      )}
    </nav>
  );
}
