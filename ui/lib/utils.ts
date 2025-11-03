import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// nodes for the hero + explorer canvas
// x/y are 0-1 normalized, gets multiplied by canvas dimensions at render time
export const GRAPH_NODES = [
  { id: "mbappe",       label: "Mbappé",        type: "player",  x: 0.5,  y: 0.35 },
  { id: "haaland",      label: "Haaland",        type: "player",  x: 0.2,  y: 0.55 },
  { id: "salah",        label: "Salah",          type: "player",  x: 0.75, y: 0.6  },
  { id: "bellingham",   label: "Bellingham",     type: "player",  x: 0.38, y: 0.7  },
  { id: "vinicius",     label: "Vinícius Jr.",   type: "player",  x: 0.62, y: 0.25 },
  { id: "yamal",        label: "Yamal",          type: "player",  x: 0.15, y: 0.3  },
  { id: "real-madrid",  label: "Real Madrid",    type: "club",    x: 0.5,  y: 0.5  },
  { id: "man-city",     label: "Man City",       type: "club",    x: 0.22, y: 0.45 },
  { id: "liverpool",    label: "Liverpool",      type: "club",    x: 0.72, y: 0.45 },
  { id: "barcelona",    label: "Barcelona",      type: "club",    x: 0.3,  y: 0.25 },
  { id: "la-liga",      label: "La Liga",        type: "league",  x: 0.5,  y: 0.2  },
  // premier league sits bottom-left, felt more natural layout-wise
  { id: "premier-league", label: "Premier League", type: "league", x: 0.15, y: 0.65 },
  { id: "france",       label: "France",         type: "nation",  x: 0.7,  y: 0.2  },
  { id: "norway",       label: "Norway",         type: "nation",  x: 0.08, y: 0.42 },
  { id: "egypt",        label: "Egypt",          type: "nation",  x: 0.88, y: 0.55 },
  { id: "ancelotti",    label: "Ancelotti",      type: "manager", x: 0.65, y: 0.62 },
  { id: "guardiola",    label: "Guardiola",      type: "manager", x: 0.1,  y: 0.55 },
];

export const GRAPH_EDGES = [
  { from: "mbappe",      to: "real-madrid",     label: "playsFor" },
  { from: "vinicius",    to: "real-madrid",     label: "playsFor" },
  { from: "bellingham",  to: "real-madrid",     label: "playsFor" },
  { from: "haaland",     to: "man-city",        label: "playsFor" },
  { from: "salah",       to: "liverpool",       label: "playsFor" },
  { from: "yamal",       to: "barcelona",       label: "playsFor" },
  { from: "real-madrid", to: "la-liga",         label: "competesIn" },
  { from: "barcelona",   to: "la-liga",         label: "competesIn" },
  { from: "man-city",    to: "premier-league",  label: "competesIn" },
  { from: "liverpool",   to: "premier-league",  label: "competesIn" },
  { from: "mbappe",      to: "france",          label: "hasNationality" },
  { from: "haaland",     to: "norway",          label: "hasNationality" },
  { from: "salah",       to: "egypt",           label: "hasNationality" },
  { from: "real-madrid", to: "ancelotti",       label: "managedBy" },
  { from: "man-city",    to: "guardiola",       label: "managedBy" },
];

// node colours by entity type — matches the ontology class colours
export const NODE_COLORS: Record<string, string> = {
  player:  "#3B82F6",
  club:    "#0D9488",
  league:  "#F59E0B",
  manager: "#EF4444",
  nation:  "#22C55E",
};

// clubs are bigger since they're hubs connecting players + leagues
export const NODE_SIZES: Record<string, number> = {
  player:  8,
  club:    14,
  league:  12,
  manager: 8,
  nation:  10,
};

// used on the landing page stats strip
export const STATS = [
  { label: "Players",        value: 25,  suffix: "" },
  { label: "Clubs",          value: 12,  suffix: "" },
  { label: "Leagues",        value: 5,   suffix: "" },
  { label: "RDF Triples",    value: 575, suffix: "" },
  { label: "SPARQL Queries", value: 5,   suffix: "" },
  { label: "Nations",        value: 18,  suffix: "" },
];
