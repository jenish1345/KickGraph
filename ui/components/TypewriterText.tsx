"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  lines:       string[]
  speed?:      number   // ms per character
  className?:  string
  onComplete?: () => void
}

// types out each line character by character once in view
// resets and retypes if the component re-enters the viewport
export default function TypewriterText({
  lines,
  speed      = 40,
  className  = "",
  onComplete,
}: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const started    = useRef(false);

  const [displayed, setDisplayed] = useState<string[]>([]);
  const [lineIdx,   setLineIdx]   = useState(0);
  const [charIdx,   setCharIdx]   = useState(0);
  const [done,      setDone]      = useState(false);

  // kick off once visible
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;
        // reset in case we're re-entering
        setDisplayed([]);
        setLineIdx(0);
        setCharIdx(0);
        setDone(false);
      },
      { threshold: 0.5 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [lines]);

  useEffect(() => {
    if (!started.current) return;

    if (lineIdx >= lines.length) {
      setDone(true);
      onComplete?.();
      return;
    }

    const line = lines[lineIdx];

    if (charIdx < line.length) {
      const t = setTimeout(() => {
        setDisplayed((prev) => {
          const next = [...prev];
          next[lineIdx] = (next[lineIdx] ?? "") + line[charIdx];
          return next;
        });
        setCharIdx((c) => c + 1);
      }, speed);
      return () => clearTimeout(t);
    }

    // finished this line — move to next after a short pause
    const t = setTimeout(() => {
      setLineIdx((l) => l + 1);
      setCharIdx(0);
    }, 280);
    return () => clearTimeout(t);
  }, [charIdx, lineIdx, lines, speed, onComplete]);

  return (
    <div ref={wrapperRef} className={className}>
      {lines.map((_, i) => (
        <div key={i} className="flex items-center gap-1 min-h-6">
          <span className="text-accent-success/60 text-xs mr-1">›</span>
          <span>{displayed[i] ?? ""}</span>
          {/* blinking cursor on active line */}
          {i === lineIdx && !done && (
            <span className="inline-block w-0.5 h-4 bg-accent-graph cursor-blink ml-0.5" />
          )}
        </div>
      ))}
    </div>
  );
}
