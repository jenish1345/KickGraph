"""
kickgraph_report.py
KickGraph — Semantic Football Intelligence System
Phase 5: Automated Report Generator

Generates kickgraph_report.txt with:
  • Full ontology summary (classes, properties, axioms)
  • Instance counts
  • All 5 SPARQL query results
"""

from __future__ import annotations

import sys
import datetime
from pathlib import Path
from typing import Any

from rdflib import Graph, Namespace
from kickgraph_query import load_graph, run_all_queries, count_instances

KG       = Namespace("http://kickgraph.io/ontology#")
TTL_FILE = Path(__file__).parent / "kickgraph_ontology.ttl"
RPT_FILE = Path(__file__).parent / "kickgraph_report.txt"

# ─────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────

def hr(char: str = "═", width: int = 70) -> str:
    return char * width


def section_header(title: str) -> str:
    line = hr()
    return f"\n{line}\n  {title}\n{line}\n"


def fmt_table(rows: list[dict[str, Any]], cols: list[str]) -> str:
    if not rows:
        return "  (no results)\n"
    widths = {c: max(len(c), max(len(str(r.get(c, ""))) for r in rows)) for c in cols}
    header = "  " + "  ".join(c.ljust(widths[c]) for c in cols)
    sep    = "  " + "  ".join("─" * widths[c] for c in cols)
    lines  = [header, sep]
    for row in rows:
        lines.append("  " + "  ".join(str(row.get(c, "")).ljust(widths[c]) for c in cols))
    lines.append(f"\n  → {len(rows)} result(s)")
    return "\n".join(lines) + "\n"


# ─────────────────────────────────────────────────────────────
# Report assembly
# ─────────────────────────────────────────────────────────────

def generate_report(g: Graph, counts: dict[str, int], results: dict[str, list]) -> str:
    ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    lines: list[str] = []

    # ── Header ────────────────────────────────────────────────
    lines.append(hr("═"))
    lines.append("  KickGraph — Semantic Football Intelligence System")
    lines.append("  Automated Ontology & Query Report")
    lines.append(f"  Generated : {ts}")
    lines.append(f"  Source    : kickgraph_ontology.ttl")
    lines.append(f"  Triples   : {len(g)}")
    lines.append(hr("═"))

    # ── 1. Ontology metadata ──────────────────────────────────
    lines.append(section_header("1. ONTOLOGY METADATA"))
    lines.append("  IRI         : http://kickgraph.io/ontology")
    lines.append("  Version     : 1.0.0")
    lines.append("  Format      : Turtle (.ttl) / OWL 2 DL")
    lines.append("  Prefixes    : kg: | rdf: | rdfs: | owl: | xsd: | dc:")
    lines.append("")

    # ── 2. Class definitions ──────────────────────────────────
    lines.append(section_header("2. CLASS DEFINITIONS  (TBox)"))
    classes = [
        ("kg:Player",   "A professional football player."),
        ("kg:Club",     "A professional football club."),
        ("kg:League",   "A football league or competition."),
        ("kg:Manager",  "A football club manager / head coach."),
        ("kg:Nation",   "A country or nation state."),
        ("kg:Transfer", "A player transfer event between two clubs."),
    ]
    for cls, desc in classes:
        lines.append(f"  {cls:<20} — {desc}")
    lines.append("")

    # ── 3. OWL Axioms ─────────────────────────────────────────
    lines.append(section_header("3. OWL AXIOMS"))
    axioms = [
        ("Disjoint classes",         "Player ⊓ Manager ≡ ⊥  (Player and Manager are disjoint)"),
        ("Exact cardinality",        "Club ⊑ (competesIn exactly 1 League)"),
        ("Min qualified cardinality","Player ⊑ (hasNationality min 1 Nation)"),
    ]
    for name, formal in axioms:
        lines.append(f"  [{name}]")
        lines.append(f"    {formal}")
        lines.append("")

    # ── 4. Object properties ──────────────────────────────────
    lines.append(section_header("4. OBJECT PROPERTIES"))
    obj_props = [
        ("kg:playsFor",       "Player",         "Club",    "Player currently plays for Club"),
        ("kg:managedBy",      "Club",           "Manager", "Club is managed by Manager"),
        ("kg:competesIn",     "Club",           "League",  "Club competes in League"),
        ("kg:belongsTo",      "League",         "Nation",  "League belongs to Nation"),
        ("kg:transferredTo",  "Transfer",       "Club",    "Transfer destination club"),
        ("kg:transferredFrom","Transfer",       "Club",    "Transfer source club"),
        ("kg:involvesPlayer", "Transfer",       "Player",  "Player involved in Transfer"),
        ("kg:hasNationality", "Player|Manager", "Nation",  "Person has nationality of Nation"),
    ]
    header = f"  {'Property':<22} {'Domain':<16} {'Range':<10} Description"
    lines.append(header)
    lines.append("  " + "─" * 70)
    for prop, dom, rng, desc in obj_props:
        lines.append(f"  {prop:<22} {dom:<16} {rng:<10} {desc}")
    lines.append("")

    # ── 5. Datatype properties ────────────────────────────────
    lines.append(section_header("5. DATATYPE PROPERTIES"))
    dt_props = [
        ("kg:playerName",  "Player",         "xsd:string",  "Full name of the player"),
        ("kg:managerName", "Manager",        "xsd:string",  "Full name of the manager"),
        ("kg:clubName",    "Club",           "xsd:string",  "Official club name"),
        ("kg:leagueName",  "League",         "xsd:string",  "Official league name"),
        ("kg:nationName",  "Nation",         "xsd:string",  "Name of the nation"),
        ("kg:age",         "Player|Manager", "xsd:integer", "Age in years"),
        ("kg:position",    "Player",         "xsd:string",  "Playing position"),
        ("kg:marketValue", "Player",         "xsd:decimal", "Market value (€ millions)"),
        ("kg:goals",       "Player",         "xsd:integer", "Goals scored this season"),
        ("kg:assists",     "Player",         "xsd:integer", "Assists provided this season"),
        ("kg:transferFee", "Transfer",       "xsd:decimal", "Transfer fee (€ millions)"),
        ("kg:transferYear","Transfer",       "xsd:integer", "Year of transfer"),
    ]
    header = f"  {'Property':<22} {'Domain':<16} {'Range':<14} Description"
    lines.append(header)
    lines.append("  " + "─" * 74)
    for prop, dom, rng, desc in dt_props:
        lines.append(f"  {prop:<22} {dom:<16} {rng:<14} {desc}")
    lines.append("")

    # ── 6. Instance counts ────────────────────────────────────
    lines.append(section_header("6. INSTANCE COUNTS  (ABox)"))
    total = 0
    for cls, n in counts.items():
        bar = "█" * n
        lines.append(f"  {cls:<12} {n:>4}  {bar}")
        total += n
    lines.append("")
    lines.append(f"  Total instances : {total}")
    lines.append(f"  Total triples   : {len(g)}")
    lines.append("")

    # ── 7. SPARQL Query results ───────────────────────────────
    lines.append(section_header("7. SPARQL QUERY RESULTS"))

    lines.append("\n  Query 1: Strikers / Forwards playing in the Premier League")
    lines.append("  " + "─" * 60)
    lines.append(fmt_table(results["q1_pl_strikers"],
                           ["playerName", "position", "clubName", "goals", "assists"]))

    lines.append("\n  Query 2: Clubs managed by a manager aged over 50")
    lines.append("  " + "─" * 60)
    lines.append(fmt_table(results["q2_managers_over_50"],
                           ["clubName", "managerName", "age", "leagueName"]))

    lines.append("\n  Query 3: Players with more than 20 goals this season")
    lines.append("  " + "─" * 60)
    lines.append(fmt_table(results["q3_20plus_goals"],
                           ["playerName", "goals", "assists", "clubName", "leagueName"]))

    lines.append("\n  Query 4: Transfers with fee above €80 million")
    lines.append("  " + "─" * 60)
    lines.append(fmt_table(results["q4_big_transfers"],
                           ["playerName", "transferFee", "fromClub", "toClub", "year"]))

    lines.append("\n  Query 5: Nations with most players in La Liga")
    lines.append("  " + "─" * 60)
    lines.append(fmt_table(results["q5_la_liga_nations"],
                           ["nationName", "playerCount"]))

    # ── 8. Summary ────────────────────────────────────────────
    lines.append(section_header("8. SUMMARY"))
    lines.append("  KickGraph models the world football ecosystem as a fully")
    lines.append("  structured OWL 2 DL ontology with:")
    lines.append(f"    • {len(classes)} named classes with disjointness and cardinality axioms")
    lines.append(f"    • {len(obj_props)} object properties covering club, player & transfer relations")
    lines.append(f"    • {len(dt_props)} datatype properties for attributes and statistics")
    lines.append(f"    • {counts.get('Player',0)} players spanning 5 top European leagues")
    lines.append(f"    • {counts.get('Club',0)} clubs, {counts.get('League',0)} leagues, {counts.get('Nation',0)} nations, {counts.get('Manager',0)} managers")
    lines.append(f"    • {counts.get('Transfer',0)} transfer events captured as first-class resources")
    lines.append("")
    lines.append("  The ontology is queryable via SPARQL (kickgraph_query.py)")
    lines.append("  and visualised as an interactive graph (kickgraph_viz.py).")
    lines.append("")
    lines.append(hr("═"))
    lines.append("  End of Report — KickGraph v1.0")
    lines.append(hr("═"))

    return "\n".join(lines)


# ─────────────────────────────────────────────────────────────
# Entry point
# ─────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("Loading graph …")
    g = load_graph()

    print("Counting instances …")
    counts = count_instances(g)

    print("Running SPARQL queries …")
    results = run_all_queries(g)

    print("Assembling report …")
    report_text = generate_report(g, counts, results)

    RPT_FILE.write_text(report_text, encoding="utf-8")
    print(f"\n✔ Report written → {RPT_FILE}")
    print(report_text)
