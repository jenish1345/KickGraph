"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  value:    number
  suffix?:  string
  duration?: number  // ms, defaults to 2s
}

// counts up from 0 to `value` once the element scrolls into view
export default function StatCounter({ value, suffix = "", duration = 2000 }: Props) {
  const [count, setCount]   = useState(0);
  const spanRef             = useRef<HTMLSpanElement>(null);
  const hasStarted          = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasStarted.current) return;
        hasStarted.current = true;

        const startedAt = Date.now();

        const step = () => {
          const elapsed  = Date.now() - startedAt;
          const progress = Math.min(elapsed / duration, 1);
          // ease-out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.round(eased * value));
          if (progress < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <span ref={spanRef}>
      {count.toLocaleString()}{suffix}
    </span>
  );
}
