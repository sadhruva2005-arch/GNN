from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import networkx as nx
import numpy as np

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/graph-data")
def get_graph_data():
    # 1. Identify Nodes and Edges
    G = nx.Graph()
    # Nodes: Users in a social network
    nodes = ["Alice", "Bob", "Charlie", "David", "Eve"]
    G.add_nodes_from(nodes)
    
    # Edges: Friendship connections
    edges = [("Alice", "Bob"), ("Alice", "Charlie"), ("Bob", "David"), ("Charlie", "Eve"), ("David", "Eve")]
    G.add_edges_from(edges)
    
    # 2. Node and Edge Features
    node_features = {
        "Alice": {"age": 25, "active": 1},
        "Bob": {"age": 30, "active": 0},
        "Charlie": {"age": 22, "active": 1},
        "David": {"age": 28, "active": 1},
        "Eve": {"age": 24, "active": 0}
    }
    
    edge_features = {
        ("Alice", "Bob"): {"interaction_score": 0.8},
        ("Alice", "Charlie"): {"interaction_score": 0.5},
        ("Bob", "David"): {"interaction_score": 0.9},
        ("Charlie", "Eve"): {"interaction_score": 0.2},
        ("David", "Eve"): {"interaction_score": 0.7}
    }
    
    # 3. Compute Matrices
    incidence_matrix = nx.incidence_matrix(G).todense().tolist()
    adjacency_matrix = nx.adjacency_matrix(G).todense().tolist()
    
    # Degree Matrix
    degrees = [val for (node, val) in G.degree()]
    degree_matrix = np.diag(degrees).tolist()
    
    # Laplacian Matrix (L = D - A)
    laplacian_matrix = nx.laplacian_matrix(G).todense().tolist()
    
    # 4. Construct computational graph for one node & obtain node embedding
    # Node features matrix X (N x F) where N=5, F=2
    X = np.array([[feats["age"], feats["active"]] for feats in node_features.values()])
    
    # Basic GCN layer for embedding (H = ReLU( A_hat * X * W ))
    # Let A_hat = A + I
    A = np.array(adjacency_matrix)
    I = np.eye(len(nodes))
    A_hat = A + I
    
    # Compute Normalized D^-0.5
    D_hat = np.diag([sum(row) for row in A_hat])
    D_hat_inv_sqrt = np.diag(1.0 / np.sqrt(np.diag(D_hat)))
    
    # Normalized Adjacency A_norm
    A_norm = D_hat_inv_sqrt.dot(A_hat).dot(D_hat_inv_sqrt)
    
    # Random Weights W for projection
    np.random.seed(42)  # For reproducibility
    W = np.random.randn(2, 4) # Project from 2 features to 4-dim embedding
    
    # Message passing + linear projection
    # H = A_norm * X * W
    embeddings = np.dot(A_norm, X).dot(W)
    
    # Focus on node 'Alice' (index 0)
    target_node = "Alice"
    target_embedding = embeddings[0].tolist()
    
    return {
        "nodes": nodes,
        "edges": edges,
        "node_features": node_features,
        "edge_features": [{"edge": [u, v], "features": feats} for (u, v), feats in edge_features.items()],
        "incidence_matrix": incidence_matrix,
        "adjacency_matrix": adjacency_matrix,
        "degree_matrix": degree_matrix,
        "laplacian_matrix": laplacian_matrix,
        "target_node": target_node,
        "node_embedding": target_embedding
    }
