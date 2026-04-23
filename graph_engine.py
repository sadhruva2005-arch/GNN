from __future__ import annotations

from typing import Any, Dict, List, Tuple

import networkx as nx
import numpy as np
import torch


DEMO_GRAPH: Dict[str, Any] = {
    "scenario_title": "Student Study Circle Network",
    "scenario_description": (
        "A small NMIMS study-circle social network where nodes are students "
        "and edge weights represent collaboration strength."
    ),
    "nodes": [
        {"name": "Aarav", "age": 21, "active": 1},
        {"name": "Diya", "age": 20, "active": 1},
        {"name": "Kabir", "age": 22, "active": 1},
        {"name": "Meera", "age": 21, "active": 0},
        {"name": "Neha", "age": 20, "active": 1},
        {"name": "Rohan", "age": 23, "active": 0},
    ],
    "edges": [
        {"source": "Aarav", "target": "Diya", "weight": 0.92},
        {"source": "Aarav", "target": "Kabir", "weight": 0.85},
        {"source": "Diya", "target": "Meera", "weight": 0.64},
        {"source": "Kabir", "target": "Meera", "weight": 0.73},
        {"source": "Kabir", "target": "Neha", "weight": 0.88},
        {"source": "Meera", "target": "Rohan", "weight": 0.58},
        {"source": "Neha", "target": "Rohan", "weight": 0.76},
        {"source": "Diya", "target": "Neha", "weight": 0.67},
    ],
    "target_node": "Kabir",
    "embedding_dim": 4,
}


def _round_list(values: List[float], digits: int = 4) -> List[float]:
    return [round(float(value), digits) for value in values]


def _round_matrix(matrix: np.ndarray, digits: int = 4) -> List[List[float]]:
    return [[round(float(value), digits) for value in row] for row in matrix.tolist()]


def _scale_layout(layout: Dict[str, np.ndarray]) -> Dict[str, Dict[str, float]]:
    xs = [point[0] for point in layout.values()]
    ys = [point[1] for point in layout.values()]

    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)

    width = max(max_x - min_x, 1e-6)
    height = max(max_y - min_y, 1e-6)

    scaled = {}
    for node, point in layout.items():
        scaled[node] = {
            "x": round(0.12 + ((point[0] - min_x) / width) * 0.76, 4),
            "y": round(0.12 + ((point[1] - min_y) / height) * 0.76, 4),
        }
    return scaled


def _validate_graph(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> None:
    if len(nodes) < 2:
        raise ValueError("At least two nodes are required.")
    if not edges:
        raise ValueError("At least one edge is required.")

    names: List[str] = []
    seen = set()
    for node in nodes:
        name = str(node.get("name", "")).strip()
        if not name:
            raise ValueError("Every node must have a non-empty name.")
        key = name.lower()
        if key in seen:
            raise ValueError(f"Duplicate node name detected: {name}")
        seen.add(key)
        names.append(name)

    valid_names = set(names)
    seen_edges = set()
    for edge in edges:
        source = str(edge.get("source", "")).strip()
        target = str(edge.get("target", "")).strip()
        if source not in valid_names or target not in valid_names:
            raise ValueError("All edges must connect existing nodes.")
        if source == target:
            raise ValueError("Self-loops are not allowed in this lab demo.")
        pair = tuple(sorted((source, target)))
        if pair in seen_edges:
            raise ValueError(f"Duplicate edge detected: {source} - {target}")
        seen_edges.add(pair)


def _build_graph(
    nodes: List[Dict[str, Any]],
    edges: List[Dict[str, Any]],
) -> Tuple[nx.Graph, Dict[str, Dict[str, float]], List[str], List[Tuple[str, str]]]:
    graph = nx.Graph()
    node_features: Dict[str, Dict[str, float]] = {}

    ordered_nodes: List[str] = []
    for node in nodes:
        name = str(node["name"]).strip()
        age = float(node.get("age", 0))
        active = float(node.get("active", 0))
        graph.add_node(name, age=age, active=active)
        node_features[name] = {"age": age, "active": active}
        ordered_nodes.append(name)

    ordered_edges: List[Tuple[str, str]] = []
    for edge in edges:
        source = str(edge["source"]).strip()
        target = str(edge["target"]).strip()
        weight = float(edge.get("weight", 1.0))
        weight = max(0.05, min(1.0, weight))
        graph.add_edge(source, target, weight=weight)
        ordered_edges.append((source, target))

    return graph, node_features, ordered_nodes, ordered_edges


def _compute_feature_matrix(
    graph: nx.Graph,
    node_features: Dict[str, Dict[str, float]],
    ordered_nodes: List[str],
) -> Tuple[np.ndarray, List[Dict[str, Any]], List[str]]:
    ages = np.array([node_features[node]["age"] for node in ordered_nodes], dtype=float)
    active = np.array([node_features[node]["active"] for node in ordered_nodes], dtype=float)
    weighted_degree = np.array(
        [graph.degree(node, weight="weight") for node in ordered_nodes],
        dtype=float,
    )
    clustering = np.array(
        [nx.clustering(graph, node, weight="weight") for node in ordered_nodes],
        dtype=float,
    )

    age_norm = ages / max(float(ages.max()), 1.0)
    degree_norm = weighted_degree / max(float(weighted_degree.max()), 1.0)

    feature_matrix = np.column_stack([age_norm, active, degree_norm, clustering])

    feature_rows: List[Dict[str, Any]] = []
    for index, node in enumerate(ordered_nodes):
        feature_rows.append(
            {
                "name": node,
                "age": int(ages[index]),
                "active": "Yes" if active[index] >= 0.5 else "No",
                "weighted_degree": round(float(weighted_degree[index]), 3),
                "clustering": round(float(clustering[index]), 3),
            }
        )

    feature_names = [
        "Age (normalized)",
        "Active status",
        "Weighted degree",
        "Clustering coefficient",
    ]
    return feature_matrix, feature_rows, feature_names


def _compute_embeddings(
    adjacency: np.ndarray,
    feature_matrix: np.ndarray,
    embedding_dim: int,
) -> Dict[str, Any]:
    torch.manual_seed(42)
    np.random.seed(42)

    x = torch.tensor(feature_matrix, dtype=torch.float32)
    a = torch.tensor(adjacency, dtype=torch.float32)
    identity = torch.eye(a.shape[0], dtype=torch.float32)

    a_hat = a + identity
    degree = a_hat.sum(dim=1).clamp(min=1e-6)
    degree_inv_sqrt = torch.diag(torch.pow(degree, -0.5))
    a_norm = degree_inv_sqrt @ a_hat @ degree_inv_sqrt

    hidden_dim = max(6, embedding_dim * 2)
    w1 = torch.randn(x.shape[1], hidden_dim, dtype=torch.float32) * 0.55
    w2 = torch.randn(hidden_dim, embedding_dim, dtype=torch.float32) * 0.45

    aggregated_input = a_norm @ x
    hidden_pre = aggregated_input @ w1
    hidden = torch.relu(hidden_pre)
    aggregated_hidden = a_norm @ hidden
    embedding_pre = aggregated_hidden @ w2
    embeddings = torch.relu(embedding_pre)

    return {
        "a_norm": a_norm.numpy(),
        "aggregated_input": aggregated_input.numpy(),
        "hidden": hidden.numpy(),
        "aggregated_hidden": aggregated_hidden.numpy(),
        "embeddings": embeddings.numpy(),
    }


def compute_graph_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    nodes = payload.get("nodes", [])
    edges = payload.get("edges", [])
    target_node = payload.get("target_node")
    embedding_dim = int(payload.get("embedding_dim") or 4)
    embedding_dim = max(2, min(16, embedding_dim))

    _validate_graph(nodes, edges)
    graph, node_features, ordered_nodes, ordered_edges = _build_graph(nodes, edges)

    adjacency = nx.to_numpy_array(
        graph,
        nodelist=ordered_nodes,
        weight="weight",
        dtype=float,
    )
    degree_values = adjacency.sum(axis=1)
    degree_matrix = np.diag(degree_values)
    laplacian = degree_matrix - adjacency

    incidence = np.asarray(
        nx.incidence_matrix(
            graph,
            nodelist=ordered_nodes,
            edgelist=ordered_edges,
            oriented=False,
            weight=None,
        ).todense(),
        dtype=float,
    )

    feature_matrix, feature_rows, feature_names = _compute_feature_matrix(
        graph,
        node_features,
        ordered_nodes,
    )
    embedding_bundle = _compute_embeddings(adjacency, feature_matrix, embedding_dim)

    if target_node not in ordered_nodes:
        target_node = ordered_nodes[0]
    target_index = ordered_nodes.index(target_node)

    graph_layout = _scale_layout(nx.spring_layout(graph, seed=42, weight="weight"))
    ego_graph = nx.ego_graph(graph, target_node, radius=1)
    ego_layout = _scale_layout(nx.spring_layout(ego_graph, seed=21, weight="weight"))

    message_table: List[Dict[str, Any]] = []
    normalized_row = embedding_bundle["a_norm"][target_index]
    for index, node in enumerate(ordered_nodes):
        coefficient = float(normalized_row[index])
        if coefficient <= 0:
            continue
        message_table.append(
            {
                "from": node,
                "normalized_weight": round(coefficient, 4),
                "feature_vector": _round_list(feature_matrix[index].tolist()),
                "message_vector": _round_list(
                    (coefficient * feature_matrix[index]).tolist()
                ),
            }
        )

    edge_rows = []
    graph_edges = []
    edge_labels = []
    for edge_index, (source, target) in enumerate(ordered_edges, start=1):
        weight = float(graph[source][target]["weight"])
        common_neighbors = len(list(nx.common_neighbors(graph, source, target)))
        label = f"e{edge_index}: {source} - {target}"
        edge_labels.append(label)
        edge_rows.append(
            {
                "edge": f"{source} - {target}",
                "weight": round(weight, 3),
                "common_neighbors": common_neighbors,
            }
        )
        graph_edges.append(
            {
                "source": source,
                "target": target,
                "weight": round(weight, 3),
                "label": label,
            }
        )

    all_embeddings = {
        ordered_nodes[index]: _round_list(embedding_bundle["embeddings"][index].tolist())
        for index in range(len(ordered_nodes))
    }

    summary = {
        "node_count": graph.number_of_nodes(),
        "edge_count": graph.number_of_edges(),
        "density": round(float(nx.density(graph)), 4),
        "average_degree": round(float(np.mean(degree_values)), 4),
        "connected_components": nx.number_connected_components(graph),
        "target_clustering": round(float(nx.clustering(graph, target_node, weight="weight")), 4),
    }

    scenario_title = payload.get("scenario_title") or "Custom Social Network"
    scenario_description = payload.get("scenario_description") or (
        "User-defined social network for Experiment 9 graph analysis."
    )

    computational_graph = {
        "target": target_node,
        "neighbors": sorted(list(graph.neighbors(target_node))),
        "ego_nodes": list(ego_graph.nodes()),
        "ego_edges": [
            {
                "source": source,
                "target": target,
                "weight": round(float(ego_graph[source][target]["weight"]), 3),
            }
            for source, target in ego_graph.edges()
        ],
        "layout": ego_layout,
        "aggregated_features": _round_list(
            embedding_bundle["aggregated_input"][target_index].tolist()
        ),
        "hidden_representation": _round_list(
            embedding_bundle["hidden"][target_index].tolist()
        ),
        "embedding": _round_list(
            embedding_bundle["embeddings"][target_index].tolist()
        ),
        "message_table": message_table,
        "description": (
            f"The target node {target_node} collects normalized messages from its "
            f"one-hop neighborhood and itself, then passes the aggregated signal "
            f"through two GCN-style projection layers."
        ),
    }

    return {
        "scenario": {
            "title": scenario_title,
            "description": scenario_description,
        },
        "summary": summary,
        "nodes": ordered_nodes,
        "edges": graph_edges,
        "node_features": feature_rows,
        "node_feature_names": feature_names,
        "edge_features": edge_rows,
        "matrix_labels": {
            "nodes": ordered_nodes,
            "edges": edge_labels,
        },
        "incidence_matrix": _round_matrix(incidence),
        "adjacency_matrix": _round_matrix(adjacency),
        "degree_matrix": _round_matrix(degree_matrix),
        "laplacian_matrix": _round_matrix(laplacian),
        "matrix_notes": {
            "incidence": "Rows are nodes and columns are edges. A value of 1 marks incidence.",
            "adjacency": "Weighted adjacency matrix based on interaction strength.",
            "degree": "Weighted degree matrix where each diagonal entry is the row-sum of A.",
            "laplacian": "Weighted Laplacian matrix computed as L = D - A.",
        },
        "graph_layout": graph_layout,
        "target_node": target_node,
        "target_embedding": _round_list(
            embedding_bundle["embeddings"][target_index].tolist()
        ),
        "all_embeddings": all_embeddings,
        "computational_graph": computational_graph,
    }
