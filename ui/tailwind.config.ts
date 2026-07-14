import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0B0F14",
        surface: "#131A22",
        card: "rgba(24,31,42,0.75)",
        border: "#2A3441",
        "text-primary": "#F4F7FA",
        "text-secondary": "#9BA8B4",
        "accent-graph": "#3B82F6",
        "accent-ai": "#8B5CF6",
        "accent-transfer": "#F59E0B",
        "accent-success": "#00D26A",
        "accent-warning": "#EF4444",
      },
      fontFamily: {
        heading: ["var(--font-space-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "draw-line": "drawLine 2s ease forwards",
        "count-up": "countUp 1s ease forwards",
        "fade-in-up": "fadeInUp 0.6s ease forwards",
        "breathe": "breathe 3s ease-in-out infinite",
        "hex-flow": "hexFlow 8s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 8px rgba(59,130,246,0.4)" },
          "50%": { boxShadow: "0 0 24px rgba(59,130,246,0.8)" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        breathe: {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" },
        },
        hexFlow: {
          "0%": { backgroundPosition: "0% 0%" },
          "100%": { backgroundPosition: "100% 100%" },
        },
        drawLine: {
          "0%": { strokeDashoffset: "1000" },
          "100%": { strokeDashoffset: "0" },
        },
        countUp: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      backgroundImage: {
        "hex-grid": "url('/hex-grid.svg')",
        "glow-radial": "radial-gradient(ellipse at center, rgba(59,130,246,0.15) 0%, transparent 70%)",
      },
      boxShadow: {
        "glow-blue": "0 0 20px rgba(59,130,246,0.35)",
        "glow-purple": "0 0 20px rgba(139,92,246,0.35)",
        "glow-amber": "0 0 20px rgba(245,158,11,0.35)",
        "card": "0 4px 24px rgba(0,0,0,0.4)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
