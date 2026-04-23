# SVKM's NMIMS
## Mukesh Patel School of Technology Management & Engineering
### Department of Artificial Intelligence, Mumbai Campus

**Course:** Advanced Topics in Machine Learning  
**Experiment No.:** 9  
**Title:** Graph Representation for Social Network

---

**Roll No.:** I002  
**Name:** Dhruva Ambhaikar  
**Class:** B.Tech AI  
**Batch:** B1  
**Date of Experiment:** 23/04/2026  
**Date of Submission:** 23/04/2026  
**Grade:** __________

---

## A.1 Aim

To illustrate social network data using graph representation and compute the following graph matrices:

- incidence matrix
- adjacency matrix
- degree matrix
- Laplacian matrix

Also, to construct the computational graph for one target node and obtain its node embedding.

## A.2 Prerequisites

- concept of graph representation
- knowledge of nodes and edges
- basic understanding of adjacency and Laplacian matrices
- introductory knowledge of graph neural networks

## A.3 Social network problem selected

For this experiment, a **student study-circle network** was considered.  
Each node represents a student in a study group, and each edge represents a collaboration relationship between two students.  
The edge weight represents the strength of collaboration or interaction between the connected students.

## B.1 Task 1 - Identify nodes and edges

### Nodes

- Aarav
- Diya
- Kabir
- Meera
- Neha
- Rohan

### Edges

- Aarav - Diya
- Aarav - Kabir
- Diya - Meera
- Kabir - Meera
- Kabir - Neha
- Meera - Rohan
- Neha - Rohan
- Diya - Neha

### Graph interpretation

The graph represents a student collaboration network.  
Students who interact more frequently or work together more closely have stronger weighted edges.  
This makes the graph suitable for matrix computation as well as graph neural message passing.

## B.2 Task 2 - Recognize node features and edge features

### Node features

The following node features were used:

1. **Age** - numeric personal attribute
2. **Active status** - binary indicator showing whether the student is active in the study circle
3. **Weighted degree** - structural feature derived from the graph
4. **Clustering coefficient** - local neighborhood cohesiveness of the node

### Edge features

The following edge features were used:

1. **Interaction strength** - weight of the edge
2. **Common neighbors** - number of shared neighbors between the connected nodes

## B.2 Task 3 - Compute graph matrices

### 1. Incidence Matrix

The incidence matrix is an `n x m` matrix where:

- `n` = number of nodes
- `m` = number of edges

Each entry is `1` if a node is incident to an edge, otherwise `0`.

### 2. Adjacency Matrix

The weighted adjacency matrix stores the interaction strength between directly connected nodes.

### 3. Degree Matrix

The degree matrix is a diagonal matrix where each diagonal element stores the weighted degree of the corresponding node.

### 4. Laplacian Matrix

The Laplacian matrix is computed as:

```text
L = D - A
```

where:

- `D` is the degree matrix
- `A` is the adjacency matrix

The Laplacian captures graph smoothness and local connectivity structure.

## B.2 Task 4 - Construct computational graph and obtain node embedding

A target node was selected and its **one-hop computational graph** was constructed using the node itself and all immediate neighbors.

### Embedding process

1. Node features were converted into a feature matrix `X`
2. Self-loops were added to the adjacency matrix
3. The adjacency matrix was normalized using:

```text
D_hat^(-1/2) A_hat D_hat^(-1/2)
```

4. Message passing was performed from neighboring nodes to the target node
5. The aggregated features were projected through a two-layer GCN-style transformation implemented in PyTorch
6. The final output vector was taken as the **node embedding**

### Benefit of the embedding

The embedding captures both:

- the original node attributes
- the structural context of the node inside the social network

## Tools used

- NetworkX
- NumPy
- PyTorch
- FastAPI
- HTML, CSS, JavaScript

## Repository

GitHub repository: [https://github.com/sadhruva2005-arch/GNN](https://github.com/sadhruva2005-arch/GNN)

## B.5 Conclusion

This experiment successfully demonstrated how social network data can be represented as a graph using nodes and weighted edges.  
The incidence, adjacency, degree, and Laplacian matrices were computed to study the structure of the network mathematically.  
A computational graph was then constructed for a target node, and a GCN-style message passing approach was used to obtain its node embedding.  
The experiment shows that graph-based learning provides a powerful way to combine node features and neighborhood structure for social network analysis.
