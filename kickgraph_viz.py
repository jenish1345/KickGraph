"""
kickgraph_viz.py
KickGraph — Semantic Football Intelligence System
Phase 4: Interactive Knowledge Graph Visualisation

Uses NetworkX + Matplotlib.
  • Dark navy background
  • Players  → steel blue
  • Clubs    → teal  (larger hub nodes)
  • Leagues  → gold
  • Managers → crimson red
  • Nations  → forest green
  • Edges labelled with property names
"""

from __future__ import annotations

import sys
from pathlib import Path
from collections import defaultdict
from typing import Any

import matplotlib
matplotlib.use("Agg")          # headless-safe backend
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import networkx as nx
from rdflib import Graph, Namespace, URIRef, Literal

# ── Namespace ─────────────────────────────────────────────────
KG  = Namespace("http://kickgraph.io/ontology#")
TTL_FILE = Path(__file__).parent / "kickgraph_ontology.ttl"
OUT_FILE = Path(__file__).parent / "kickgraph_visualization.png"

# ── Visual theme ──────────────────────────────────────────────
BG_COLOR      = "#0A0E1A"      # dark navy background
EDGE_COLOR    = "#4A5568"      # muted slate for edges
EDGE_LABEL_C  = "#A0AEC0"      # light grey for edge labels
FONT_COLOR    = "#E2E8F0"      # near-white for node labels

NODE_COLORS = {
    "Player":   "#3B82F6",   # blue
    "Club":     "#0D9488",   # teal
    "League":   "#F59E0B",   # gold
    "Manager":  "#EF4444",   # red
    "Nation":   "#22C55E",   # green
    "Transfer": "#8B5CF6",   # purple (hidden by default)
    "Unknown":  "#94A3B8",   # grey fallback
}

NODE_SIZES = {
    "Player":   280,
    "Club":     900,         # larger hub nodes
    "League":   600,
    "Manager":  350,
    "Nation":   450,
    "Transfer": 150,
    "Unknown":  200,
}

# Properties to draw as edges (object properties only)
DRAWN_PROPS = {
    str(KG.playsFor):       "playsFor",
    str(KG.managedBy):      "managedBy",
    str(KG.competesIn):     "competesIn",
    str(KG.belongsTo):      "belongsTo",
    str(KG.hasNationality): "hasNationality",
    str(KG.transferredTo):  "transferredTo",
    str(KG.involvesPlayer): "involvesPlayer",
}

# Name datatype properties (for node labels)
NAME_PROPS = {
    str(KG.playerName),
    str(KG.clubName),
    str(KG.leagueName),
    str(KG.managerName),
    str(KG.nationName),
}

# Class → type string
CLASS_MAP = {
    str(KG.Player):   "Player",
    str(KG.Club):     "Club",
    str(KG.League):   "League",
    str(KG.Manager):  "Manager",
    str(KG.Nation):   "Nation",
    str(KG.Transfer): "Transfer",
}

RDF_TYPE = "http://www.w3.org/1999/02/22-rdf-syntax-ns#type"


# ═══════════════════════════════════════════════════════════════
# Graph builder
# ═══════════════════════════════════════════════════════════════

def shorten(uri: str) -> str:
    """Strip namespace prefix for display."""
    for ns in ("http://kickgraph.io/ontology#",):
        if uri.startswith(ns):
            return uri[len(ns):]
    return uri.rsplit("/", 1)[-1].rsplit("#", 1)[-1]


def build_nx_graph(rdf: Graph) -> tuple[nx.DiGraph, dict, dict, dict]:
    """
    Convert the RDF graph into a NetworkX DiGraph.

    Returns:
        G        – the directed graph
        node_types  – {node_id: type_str}
        node_labels – {node_id: display_label}
        edge_labels – {(u,v): property_name}
    """
    G = nx.DiGraph()
    node_types:  dict[str, str]           = {}
    node_labels: dict[str, str]           = {}
    edge_labels: dict[tuple[str,str], str] = {}

    # ── Pass 1: collect types and name labels ─────────────────
    name_map: dict[str, str] = {}
    for s, p, o in rdf:
        s_str = str(s)
        p_str = str(p)
        if p_str == RDF_TYPE and isinstance(o, URIRef):
            node_types[s_str] = CLASS_MAP.get(str(o), "Unknown")
        if p_str in NAME_PROPS and isinstance(o, Literal):
            name_map[s_str] = str(o)

    # ── Pass 2: add edges for drawn object properties ─────────
    for s, p, o in rdf:
        p_str = str(p)
        if p_str not in DRAWN_PROPS:
            continue
        if not isinstance(o, URIRef):
            continue
        s_str = str(s)
        o_str = str(o)
        # Skip Transfer nodes from the main view to reduce clutter
        if node_types.get(s_str) == "Transfer":
            continue
        G.add_edge(s_str, o_str)
        edge_labels[(s_str, o_str)] = DRAWN_PROPS[p_str]

    # ── Build display labels ──────────────────────────────────
    for node in G.nodes():
        node_labels[node] = name_map.get(node, shorten(node))

    return G, node_types, node_labels, edge_labels


# ═══════════════════════════════════════════════════════════════
# Visualiser
# ═══════════════════════════════════════════════════════════════

def visualise(rdf: Graph) -> None:
    G, node_types, node_labels, edge_labels = build_nx_graph(rdf)

    print(f"  Graph: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges")

    # ── Layout ────────────────────────────────────────────────
    # Spring layout with extra spacing; seed for reproducibility
    pos = nx.spring_layout(G, k=3.5, iterations=120, seed=42)

    # ── Node attribute lists ──────────────────────────────────
    node_list   = list(G.nodes())
    colors      = [NODE_COLORS.get(node_types.get(n, "Unknown"), NODE_COLORS["Unknown"]) for n in node_list]
    sizes       = [NODE_SIZES.get(node_types.get(n, "Unknown"),  NODE_SIZES["Unknown"])  for n in node_list]
    labels      = {n: node_labels.get(n, shorten(n)) for n in node_list}

    # ── Figure ────────────────────────────────────────────────
    fig, ax = plt.subplots(figsize=(26, 18), dpi=120)
    fig.patch.set_facecolor(BG_COLOR)
    ax.set_facecolor(BG_COLOR)
    ax.axis("off")

    # ── Draw edges ────────────────────────────────────────────
    nx.draw_networkx_edges(
        G, pos, ax=ax,
        edge_color=EDGE_COLOR,
        arrows=True,
        arrowsize=12,
        width=0.8,
        alpha=0.6,
        connectionstyle="arc3,rad=0.08",
    )

    # ── Draw nodes ────────────────────────────────────────────
    nx.draw_networkx_nodes(
        G, pos, ax=ax,
        nodelist=node_list,
        node_color=colors,
        node_size=sizes,
        alpha=0.92,
        linewidths=0.8,
        edgecolors="#FFFFFF22",
    )

    # ── Node labels ───────────────────────────────────────────
    nx.draw_networkx_labels(
        G, pos, labels=labels, ax=ax,
        font_size=5.5,
        font_color=FONT_COLOR,
        font_weight="bold",
    )

    # ── Edge labels (sampled to avoid overlap) ────────────────
    # Only label a representative subset of each property type
    sampled_edge_labels: dict[tuple[str,str], str] = {}
    seen_props: dict[str, int] = defaultdict(int)
    MAX_PER_PROP = 6
    for (u, v), label in edge_labels.items():
        if seen_props[label] < MAX_PER_PROP:
            sampled_edge_labels[(u, v)] = label
            seen_props[label] += 1

    nx.draw_networkx_edge_labels(
        G, pos, edge_labels=sampled_edge_labels, ax=ax,
        font_size=4.5,
        font_color=EDGE_LABEL_C,
        bbox={"boxstyle": "round,pad=0.15", "fc": "#1A2035", "ec": "none", "alpha": 0.7},
        label_pos=0.38,
    )

    # ── Legend ────────────────────────────────────────────────
    legend_items = [
        mpatches.Patch(color=NODE_COLORS["Player"],  label="Player"),
        mpatches.Patch(color=NODE_COLORS["Club"],    label="Club (hub)"),
        mpatches.Patch(color=NODE_COLORS["League"],  label="League"),
        mpatches.Patch(color=NODE_COLORS["Manager"], label="Manager"),
        mpatches.Patch(color=NODE_COLORS["Nation"],  label="Nation"),
    ]
    legend = ax.legend(
        handles=legend_items,
        loc="lower left",
        fontsize=10,
        framealpha=0.4,
        facecolor="#0A0E1A",
        edgecolor="#4A5568",
        labelcolor=FONT_COLOR,
    )

    # ── Title ─────────────────────────────────────────────────
    ax.set_title(
        "KickGraph — Semantic Football Intelligence System",
        fontsize=18, fontweight="bold",
        color=FONT_COLOR, pad=16,
    )

    plt.tight_layout()
    fig.savefig(str(OUT_FILE), facecolor=BG_COLOR, bbox_inches="tight", dpi=150)
    plt.close(fig)
    print(f"  Saved → {OUT_FILE}")


# ═══════════════════════════════════════════════════════════════
# Entry point
# ═══════════════════════════════════════════════════════════════

if __name__ == "__main__":
    if not TTL_FILE.exists():
        print(f"ERROR: {TTL_FILE} not found.")
        sys.exit(1)

    print("Loading KickGraph ontology …")
    rdf = Graph()
    rdf.parse(str(TTL_FILE), format="turtle")
    print(f"  Loaded {len(rdf)} triples")

    print("Building visualisation …")
    visualise(rdf)
    print("Done.")
