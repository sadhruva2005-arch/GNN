"""
Graph Representation for Social Network - Experiment 9
Advanced Topics in Machine Learning
SVKM's NMIMS - Mukesh Patel School of Technology Management & Engineering

Complete backend with:
  Task 1: Nodes & Edges identification
  Task 2: Node & Edge features
  Task 3: Incidence, Adjacency, Degree, Laplacian matrices
  Task 4: Computational graph + GCN node embedding
"""

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import networkx as nx
import numpy as np
import uvicorn
import json
from typing import List, Dict, Optional

app = FastAPI(title="GNN Social Network Lab")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class GraphInput(BaseModel):
    nodes: List[Dict]  # [{"name": "Alice", "age": 25, "active": 1}, ...]
    edges: List[Dict]  # [{"source": "Alice", "target": "Bob", "weight": 0.8}, ...]
    target_node: Optional[str] = None
    embedding_dim: Optional[int] = 4


@app.post("/api/compute")
def compute_graph(data: GraphInput):
    """Compute all graph matrices and node embeddings from user-provided graph data."""
    G = nx.Graph()

    # --- Task 1: Build graph from user input ---
    node_names = [n["name"] for n in data.nodes]
    G.add_nodes_from(node_names)

    edge_tuples = [(e["source"], e["target"]) for e in data.edges]
    for e in data.edges:
        G.add_edge(e["source"], e["target"], weight=e.get("weight", 1.0))

    # --- Task 2: Extract features ---
    node_features = {}
    for n in data.nodes:
        node_features[n["name"]] = {"age": n.get("age", 0), "active": n.get("active", 0)}

    edge_features = []
    for e in data.edges:
        edge_features.append({
            "edge": [e["source"], e["target"]],
            "weight": e.get("weight", 1.0)
        })

    # --- Task 3: Compute all 4 matrices ---
    # Ensure consistent node ordering
    ordered_nodes = list(G.nodes())

    # Incidence Matrix (n x m)
    incidence = nx.incidence_matrix(G, nodelist=ordered_nodes).todense().tolist()

    # Adjacency Matrix (n x n)
    adjacency = nx.adjacency_matrix(G, nodelist=ordered_nodes).todense().tolist()

    # Degree Matrix (n x n)
    degrees = [G.degree(n) for n in ordered_nodes]
    degree_mat = np.diag(degrees).tolist()

    # Laplacian Matrix L = D - A (n x n)
    laplacian = nx.laplacian_matrix(G, nodelist=ordered_nodes).todense().tolist()

    # --- Task 4: GCN Embedding ---
    # Feature matrix X  (N x F), F=2 features: age, active
    X = np.array([[node_features[n]["age"], node_features[n]["active"]] for n in ordered_nodes], dtype=float)

    # Normalize features for better embeddings
    for col in range(X.shape[1]):
        col_max = X[:, col].max()
        if col_max > 0:
            X[:, col] = X[:, col] / col_max

    A = np.array(adjacency, dtype=float)
    I = np.eye(len(ordered_nodes))
    A_hat = A + I  # Add self-loops

    # Symmetric normalization: D_hat^(-1/2) * A_hat * D_hat^(-1/2)
    D_hat_diag = np.array(A_hat.sum(axis=1)).flatten()
    D_hat_inv_sqrt = np.diag(1.0 / np.sqrt(D_hat_diag))
    A_norm = D_hat_inv_sqrt @ A_hat @ D_hat_inv_sqrt

    # Learnable weight matrix W (F x embedding_dim)
    np.random.seed(42)
    emb_dim = data.embedding_dim or 4
    W = np.random.randn(X.shape[1], emb_dim)

    # Single GCN layer: H = ReLU(A_norm * X * W)
    H = A_norm @ X @ W
    H = np.maximum(H, 0)  # ReLU activation

    # All node embeddings
    all_embeddings = {ordered_nodes[i]: H[i].tolist() for i in range(len(ordered_nodes))}

    # Target node embedding
    target = data.target_node or ordered_nodes[0]
    if target not in ordered_nodes:
        target = ordered_nodes[0]
    target_idx = ordered_nodes.index(target)
    target_embedding = H[target_idx].tolist()

    # Computational graph info for target node
    neighbors = list(G.neighbors(target))
    comp_graph = {
        "target": target,
        "neighbors": neighbors,
        "aggregated_features": (A_norm[target_idx] @ X).tolist(),
        "description": f"Node '{target}' aggregates features from neighbors {neighbors} "
                       f"(plus self-loop) via normalized adjacency, then projects through W."
    }

    return {
        "nodes": ordered_nodes,
        "edges": [[e["source"], e["target"]] for e in data.edges],
        "edge_labels": list(G.edges()),
        "node_features": node_features,
        "edge_features": edge_features,
        "incidence_matrix": incidence,
        "adjacency_matrix": adjacency,
        "degree_matrix": degree_mat,
        "laplacian_matrix": laplacian,
        "target_node": target,
        "target_embedding": target_embedding,
        "all_embeddings": all_embeddings,
        "computational_graph": comp_graph,
    }


# Serve static files
app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
