# ATML Lab 9 - Graph Representation for Social Network

This repository contains a complete implementation of **Experiment 9** for the NMIMS Advanced Topics in Machine Learning lab.

The project includes:

- an interactive frontend for building and exploring a social network
- automatic computation of the **incidence, adjacency, degree, and Laplacian matrices**
- node and edge feature analysis
- a **GCN-style node embedding** workflow implemented with **NetworkX + PyTorch**
- a ready-to-submit lab report in [LAB_REPORT.md](LAB_REPORT.md)

## Social network problem

The default example models a **student study-circle network** where:

- **nodes** are students
- **edges** represent collaboration or communication links
- **edge weights** represent interaction strength

The user can also edit the network directly in the frontend.

## Tech stack

- **Backend:** FastAPI
- **Graph processing:** NetworkX
- **Numerical computation:** NumPy
- **Node embeddings:** PyTorch
- **Frontend:** Vanilla HTML, CSS, JavaScript

## Run locally

```bash
pip3 install -r requirements.txt
python3 app.py
```

Then open:

```text
http://localhost:8000
```

## What the app covers

### Task 1

- identify nodes and edges
- illustrate the social graph visually

### Task 2

- recognize node features
- recognize edge features

### Task 3

- compute the incidence matrix
- compute the adjacency matrix
- compute the degree matrix
- compute the Laplacian matrix

### Task 4

- construct the one-hop computational graph for a target node
- perform message passing using a normalized adjacency formulation
- obtain a node embedding from a two-layer GCN-style projection

## Files

- [app.py](app.py) - FastAPI application and routes
- [graph_engine.py](graph_engine.py) - graph construction, matrix computation, and embedding logic
- [static/index.html](static/index.html) - frontend layout
- [static/styles.css](static/styles.css) - frontend styling
- [static/script.js](static/script.js) - frontend interactivity and rendering
- [LAB_REPORT.md](LAB_REPORT.md) - completed lab writeup
