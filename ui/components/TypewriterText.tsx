"use client";

import { useEffect, useState, useRef } from "react";

interface Props {
  lines: string[];
  speed?: number;
  className?: string;
  onComplete?: () => void;
}

export default function TypewriterText({ lines, speed = 40, className = "", onComplete }: Props) {
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [currentLine, setCurrentLine] = useState(0);
  const [currentChar, setCurrentChar] = useState(0);
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started.current) return;
    if (currentLine >= lines.length) {
      setDone(true);
      onComplete?.();
      return;
    }

    const line = lines[currentLine];
    if (currentChar < line.length) {
      const timer = setTimeout(() => {
        setDisplayedLines((prev) => {
          const next = [...prev];
          next[currentLine] = (next[currentLine] || "") + line[currentChar];
          return next;
        });
        setCurrentChar((c) => c + 1);
      }, speed);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setCurrentLine((l) => l + 1);
        setCurrentChar(0);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [currentChar, currentLine, lines, speed, onComplete]);

  // Restart typing when intersection fires
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          setDisplayedLines([]);
          setCurrentLine(0);
          setCurrentChar(0);
          setDone(false);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [lines]);

  return (
    <div ref={ref} className={className}>
      {lines.map((_, i) => (
        <div key={i} className="flex items-center gap-1 min-h-6">
          <span className="text-accent-success/60 text-xs mr-1">›</span>
          <span>{displayedLines[i] || ""}</span>
          {i === currentLine && !done && (
            <span className="inline-block w-0.5 h-4 bg-accent-graph cursor-blink ml-0.5" />
          )}
        </div>
      ))}
    </div>
  );
}
