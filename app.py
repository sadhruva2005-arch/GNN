from __future__ import annotations

import socket
from typing import Any, Dict, List, Optional

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from graph_engine import DEMO_GRAPH, compute_graph_payload


class GraphInput(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    target_node: Optional[str] = None
    embedding_dim: Optional[int] = 4
    scenario_title: Optional[str] = None
    scenario_description: Optional[str] = None


app = FastAPI(
    title="Graph Representation for Social Network - Experiment 9",
    description="Interactive ATML Lab 9 app for graph matrices and node embeddings.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.get("/api/demo")
def demo() -> Dict[str, Any]:
    return compute_graph_payload(DEMO_GRAPH)


@app.post("/api/compute")
def compute(data: GraphInput) -> Dict[str, Any]:
    try:
        payload = data.model_dump() if hasattr(data, "model_dump") else data.dict()
        return compute_graph_payload(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


app.mount("/", StaticFiles(directory="static", html=True), name="static")


def _pick_port() -> int:
    for port in (8000, 8001, 8002, 8502):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind(("0.0.0.0", port))
                return port
            except OSError:
                continue
    return 8000


if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=_pick_port(), reload=False)
