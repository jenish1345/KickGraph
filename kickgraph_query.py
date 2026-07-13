"""
kickgraph_query.py
KickGraph — Semantic Football Intelligence System
Phase 3: SPARQL Query Engine

Loads kickgraph_ontology.ttl and executes 5 analytical queries.
Results are printed to stdout and returned as structured data for
the report generator.
"""

from __future__ import annotations

import sys
import textwrap
from pathlib import Path
from typing import Any

from rdflib import Graph, Namespace
from rdflib.plugins.sparql import prepareQuery

# ── Namespaces ────────────────────────────────────────────────
KG = Namespace("http://kickgraph.io/ontology#")
TTL_FILE = Path(__file__).parent / "kickgraph_ontology.ttl"

# ── Colour helpers (ANSI) ─────────────────────────────────────
BOLD  = "\033[1m"
CYAN  = "\033[96m"
GREEN = "\033[92m"
GOLD  = "\033[93m"
RED   = "\033[91m"
RESET = "\033[0m"


def banner(title: str) -> None:
    width = 68
    print(f"\n{BOLD}{CYAN}{'═' * width}{RESET}")
    print(f"{BOLD}{CYAN}  {title}{RESET}")
    print(f"{BOLD}{CYAN}{'═' * width}{RESET}")


def section(num: int, title: str) -> None:
    print(f"\n{BOLD}{GOLD}Query {num}: {title}{RESET}")
    print(f"{GOLD}{'─' * 60}{RESET}")


# ── Graph loader ──────────────────────────────────────────────
def load_graph() -> Graph:
    if not TTL_FILE.exists():
        print(f"{RED}ERROR: {TTL_FILE} not found.{RESET}")
        sys.exit(1)
    g = Graph()
    g.parse(str(TTL_FILE), format="turtle")
    print(f"{GREEN}✔ Loaded KickGraph ontology — {len(g)} triples{RESET}")
    return g


# ── SPARQL helpers ────────────────────────────────────────────
def run_query(g: Graph, sparql: str) -> list[dict[str, Any]]:
    """Execute a SPARQL SELECT and return a list of row dicts."""
    results = g.query(textwrap.dedent(sparql))
    rows: list[dict[str, Any]] = []
    for row in results:
        rows.append({str(var): str(row[var]) for var in results.vars})
    return rows


def print_table(rows: list[dict[str, Any]], cols: list[str]) -> None:
    if not rows:
        print(f"  {RED}No results found.{RESET}")
        return
    # Column widths
    widths = {c: max(len(c), max(len(r.get(c, "")) for r in rows)) for c in cols}
    header = "  " + "  ".join(c.ljust(widths[c]) for c in cols)
    sep    = "  " + "  ".join("─" * widths[c] for c in cols)
    print(header)
    print(sep)
    for row in rows:
        print("  " + "  ".join(str(row.get(c, "")).ljust(widths[c]) for c in cols))
    print(f"\n  {GREEN}→ {len(rows)} result(s){RESET}")


# ═══════════════════════════════════════════════════════════════
# QUERY DEFINITIONS
# ═══════════════════════════════════════════════════════════════

# Query 1 – All strikers playing in the Premier League
Q1 = """
    PREFIX kg: <http://kickgraph.io/ontology#>
    SELECT ?playerName ?position ?clubName ?goals ?assists
    WHERE {
        ?player a kg:Player ;
                kg:playerName  ?playerName ;
                kg:position    ?position ;
                kg:goals       ?goals ;
                kg:assists     ?assists ;
                kg:playsFor    ?club .
        ?club   kg:clubName    ?clubName ;
                kg:competesIn  ?league .
        ?league kg:leagueName  "Premier League" .
        FILTER(LCASE(?position) IN ("striker", "forward"))
    }
    ORDER BY DESC(?goals)
"""

# Query 2 – Clubs managed by a manager over 50 years old
Q2 = """
    PREFIX kg: <http://kickgraph.io/ontology#>
    SELECT ?clubName ?managerName ?age ?leagueName
    WHERE {
        ?club    a kg:Club ;
                 kg:clubName   ?clubName ;
                 kg:managedBy  ?manager ;
                 kg:competesIn ?league .
        ?manager kg:managerName ?managerName ;
                 kg:age         ?age .
        ?league  kg:leagueName  ?leagueName .
        FILTER(?age > 50)
    }
    ORDER BY DESC(?age)
"""

# Query 3 – Players with more than 20 goals this season
Q3 = """
    PREFIX kg: <http://kickgraph.io/ontology#>
    SELECT ?playerName ?goals ?assists ?clubName ?leagueName
    WHERE {
        ?player a kg:Player ;
                kg:playerName ?playerName ;
                kg:goals      ?goals ;
                kg:assists    ?assists ;
                kg:playsFor   ?club .
        ?club   kg:clubName   ?clubName ;
                kg:competesIn ?league .
        ?league kg:leagueName ?leagueName .
        FILTER(?goals > 20)
    }
    ORDER BY DESC(?goals)
"""

# Query 4 – All transfers above €80 million
Q4 = """
    PREFIX kg: <http://kickgraph.io/ontology#>
    SELECT ?playerName ?transferFee ?fromClub ?toClub ?year
    WHERE {
        ?transfer a kg:Transfer ;
                  kg:involvesPlayer ?player ;
                  kg:transferFee    ?transferFee ;
                  kg:transferredFrom ?from ;
                  kg:transferredTo   ?to ;
                  kg:transferYear    ?year .
        ?player kg:playerName ?playerName .
        ?from   kg:clubName   ?fromClub .
        ?to     kg:clubName   ?toClub .
        FILTER(?transferFee > 80)
    }
    ORDER BY DESC(?transferFee)
"""

# Query 5 – Which nation has the most players in La Liga
Q5 = """
    PREFIX kg: <http://kickgraph.io/ontology#>
    SELECT ?nationName (COUNT(?player) AS ?playerCount)
    WHERE {
        ?player a kg:Player ;
                kg:hasNationality ?nation ;
                kg:playsFor       ?club .
        ?club   kg:competesIn     ?league .
        ?league kg:leagueName     "La Liga" .
        ?nation kg:nationName     ?nationName .
    }
    GROUP BY ?nationName
    ORDER BY DESC(?playerCount)
"""


# ═══════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════

def run_all_queries(g: Graph) -> dict[str, list[dict[str, Any]]]:
    """Run all 5 queries, print results and return them."""
    results: dict[str, list[dict[str, Any]]] = {}

    # ── Q1 ──────────────────────────────────────────────────
    section(1, "Strikers / Forwards playing in the Premier League")
    rows = run_query(g, Q1)
    print_table(rows, ["playerName", "position", "clubName", "goals", "assists"])
    results["q1_pl_strikers"] = rows

    # ── Q2 ──────────────────────────────────────────────────
    section(2, "Clubs managed by a manager aged over 50")
    rows = run_query(g, Q2)
    print_table(rows, ["clubName", "managerName", "age", "leagueName"])
    results["q2_managers_over_50"] = rows

    # ── Q3 ──────────────────────────────────────────────────
    section(3, "Players with more than 20 goals this season")
    rows = run_query(g, Q3)
    print_table(rows, ["playerName", "goals", "assists", "clubName", "leagueName"])
    results["q3_20plus_goals"] = rows

    # ── Q4 ──────────────────────────────────────────────────
    section(4, "Transfers with fee above €80 million")
    rows = run_query(g, Q4)
    print_table(rows, ["playerName", "transferFee", "fromClub", "toClub", "year"])
    results["q4_big_transfers"] = rows

    # ── Q5 ──────────────────────────────────────────────────
    section(5, "Nations with most players in La Liga")
    rows = run_query(g, Q5)
    print_table(rows, ["nationName", "playerCount"])
    results["q5_la_liga_nations"] = rows

    return results


def count_instances(g: Graph) -> dict[str, int]:
    """Return instance counts per class for the report."""
    classes = {
        "Player":   "kg:Player",
        "Club":     "kg:Club",
        "League":   "kg:League",
        "Manager":  "kg:Manager",
        "Nation":   "kg:Nation",
        "Transfer": "kg:Transfer",
    }
    counts: dict[str, int] = {}
    for label, cls in classes.items():
        sparql = f"""
            PREFIX kg: <http://kickgraph.io/ontology#>
            SELECT (COUNT(?x) AS ?n) WHERE {{ ?x a {cls} . }}
        """
        rows = run_query(g, sparql)
        counts[label] = int(rows[0]["n"]) if rows else 0
    return counts


if __name__ == "__main__":
    banner("KickGraph — SPARQL Query Engine  v1.0")
    g = load_graph()

    banner("Instance Counts")
    counts = count_instances(g)
    for cls, n in counts.items():
        print(f"  {BOLD}{cls:<12}{RESET} → {GREEN}{n}{RESET}")

    banner("Executing SPARQL Queries")
    results = run_all_queries(g)

    banner("Query Engine Complete")
    print(f"{GREEN}All 5 queries executed successfully.{RESET}\n")
