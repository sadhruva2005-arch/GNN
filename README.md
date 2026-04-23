# Graph Representation for Social Network — GNN Lab (Experiment 9)

**Course:** Advanced Topics in Machine Learning  
**Institution:** SVKM's NMIMS — Mukesh Patel School of Technology Management & Engineering

## Overview

Interactive web application for **Experiment 9: Graph Representation for Social Network**.

Build a social network graph, compute all graph matrices (Adjacency, Incidence, Degree, Laplacian), and generate GCN-based node embeddings — all through a modern, dark-themed UI.

## Features

- **Interactive Graph Builder** — Add/remove nodes (with age & status features) and edges (with weights)
- **Matrix Computation** — Incidence, Adjacency, Degree, and Laplacian matrices with tabbed display
- **GCN Node Embedding** — Single-layer Graph Convolutional Network embedding via normalized adjacency
- **Demo Data** — One-click demo with 5-user social network
- **Responsive UI** — Works on desktop and mobile

## Setup & Run

```bash
pip3 install -r requirements.txt
python3 app.py
```

Then open **http://localhost:8000** in your browser.

## Tech Stack

- **Backend:** FastAPI + NetworkX + NumPy
- **Frontend:** Vanilla HTML/CSS/JS
- **Serving:** Uvicorn
