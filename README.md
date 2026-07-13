# KickGraph — Semantic Football Intelligence System

> An OWL 2 DL Knowledge Graph that models the football world as a fully structured ontology — players, clubs, leagues, managers, nations and transfers — queryable with SPARQL and visualised as an interactive graph.

---

## Project Structure

```
kickgraph/
├── kickgraph_ontology.ttl   # Full OWL ontology (TBox + ABox) in Turtle
├── kickgraph_query.py       # SPARQL query engine (5 analytical queries)
├── kickgraph_viz.py         # NetworkX + Matplotlib knowledge graph visualiser
├── kickgraph_report.py      # Automated report generator
├── kickgraph_report.txt     # Generated report (auto-created on run)
├── kickgraph_visualization.png  # Graph image (auto-created on run)
└── README.md
```

---

## What's Modelled

### Classes (TBox)
| Class      | Description                              |
|------------|------------------------------------------|
| `Player`   | A professional football player           |
| `Club`     | A professional football club             |
| `League`   | A football league (PL, La Liga, etc.)    |
| `Manager`  | A club head coach / manager              |
| `Nation`   | A country / nation state                 |
| `Transfer` | A player transfer event between clubs    |

### OWL Axioms
- **Disjoint**: `Player` and `Manager` are disjoint classes
- **Exact cardinality**: Every `Club` must `competesIn` exactly 1 `League`
- **Min cardinality**: Every `Player` must have at least 1 `hasNationality` relation to a `Nation`

### Object Properties
`playsFor` · `managedBy` · `competesIn` · `belongsTo` · `transferredTo` · `transferredFrom` · `involvesPlayer` · `hasNationality`

### Datatype Properties
`playerName` · `managerName` · `clubName` · `leagueName` · `nationName` · `age` · `position` · `marketValue` · `transferFee` · `goals` · `assists` · `transferYear`

### ABox Data
- **25 players** including Mbappé, Salah, Haaland, Vinícius Jr., Bellingham, Yamal, Kane, Lewandowski …
- **12 clubs** across all 5 leagues
- **5 leagues**: Premier League, La Liga, Serie A, Bundesliga, Ligue 1
- **10 managers** including Ancelotti, Guardiola, Arteta, Slot …
- **18 nations**
- **12 transfer events**
- **575 total RDF triples**

---

## Requirements

Python 3.8+ and:

```bash
pip install rdflib networkx matplotlib
```

> Tested with rdflib 6.3.2, networkx 3.2.1, matplotlib 3.7.2

---

## Running the Project

### Phase 3 — SPARQL Query Engine

```bash
python3 kickgraph_query.py
```

Executes 5 SPARQL queries and prints results to the terminal:

1. **PL Strikers** — all Forwards/Strikers in the Premier League
2. **Experienced managers** — clubs managed by someone over 50
3. **Top scorers** — players with more than 20 goals this season
4. **Big transfers** — transfer fees above €80 million
5. **La Liga nations** — which nationality has the most players in La Liga

---

### Phase 4 — Knowledge Graph Visualisation

```bash
python3 kickgraph_viz.py
```

Generates `kickgraph_visualization.png`:
- **Dark navy** background (`#0A0E1A`)
- **Blue** nodes → Players
- **Teal** nodes (larger) → Clubs (hub nodes)
- **Gold** nodes → Leagues
- **Red** nodes → Managers
- **Green** nodes → Nations
- Edges labelled with property names

---

### Phase 5 — Automated Report

```bash
python3 kickgraph_report.py
```

Generates `kickgraph_report.txt` containing:
- Full ontology summary (classes, properties, axioms)
- Instance counts with bar chart
- All 5 SPARQL query results in tabular format

---

## SPARQL Query Examples

You can run ad-hoc queries against the TTL file using rdflib directly:

```python
from rdflib import Graph

g = Graph()
g.parse("kickgraph_ontology.ttl", format="turtle")

q = """
    PREFIX kg: <http://kickgraph.io/ontology#>
    SELECT ?name ?goals WHERE {
        ?p a kg:Player ;
           kg:playerName ?name ;
           kg:goals ?goals .
    } ORDER BY DESC(?goals) LIMIT 5
"""
for row in g.query(q):
    print(row.name, row.goals)
```

---

## Architecture

```
kickgraph_ontology.ttl
        │
        ├──► kickgraph_query.py   (rdflib SPARQL engine)
        │           │
        │           └──► kickgraph_report.py  (calls query.py)
        │                       │
        │                       └──► kickgraph_report.txt
        │
        └──► kickgraph_viz.py    (NetworkX + Matplotlib)
                    │
                    └──► kickgraph_visualization.png
```

---

## Ontology Namespace

```
@prefix kg: <http://kickgraph.io/ontology#>
```

All classes and properties live under this IRI. The ontology conforms to **OWL 2 DL**.

---

## Licence

MIT — free to use, extend, and republish.
