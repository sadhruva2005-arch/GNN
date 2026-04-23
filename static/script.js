let nodes = [];
let edges = [];
let resultData = null;
let scenarioTitle = "Custom Social Network";
let scenarioDescription = "User-defined social network for Experiment 9 graph analysis.";

const demoGraph = {
    scenario_title: "Student Study Circle Network",
    scenario_description:
        "A small NMIMS study-circle social network where nodes are students and edge weights represent collaboration strength.",
    nodes: [
        { name: "Aarav", age: 21, active: 1 },
        { name: "Diya", age: 20, active: 1 },
        { name: "Kabir", age: 22, active: 1 },
        { name: "Meera", age: 21, active: 0 },
        { name: "Neha", age: 20, active: 1 },
        { name: "Rohan", age: 23, active: 0 },
    ],
    edges: [
        { source: "Aarav", target: "Diya", weight: 0.92 },
        { source: "Aarav", target: "Kabir", weight: 0.85 },
        { source: "Diya", target: "Meera", weight: 0.64 },
        { source: "Kabir", target: "Meera", weight: 0.73 },
        { source: "Kabir", target: "Neha", weight: 0.88 },
        { source: "Meera", target: "Rohan", weight: 0.58 },
        { source: "Neha", target: "Rohan", weight: 0.76 },
        { source: "Diya", target: "Neha", weight: 0.67 },
    ],
    target_node: "Kabir",
    embedding_dim: 4,
};

function showError(message) {
    const banner = document.getElementById("error-msg");
    banner.textContent = message;
    banner.hidden = false;
}

function hideError() {
    const banner = document.getElementById("error-msg");
    banner.hidden = true;
    banner.textContent = "";
}

function loadDemo() {
    nodes = demoGraph.nodes.map((node) => ({ ...node }));
    edges = demoGraph.edges.map((edge) => ({ ...edge }));
    scenarioTitle = demoGraph.scenario_title;
    scenarioDescription = demoGraph.scenario_description;
    renderTokens();
    updateSelects();
    document.getElementById("target-node-select").value = demoGraph.target_node;
    document.getElementById("embedding-dim").value = demoGraph.embedding_dim;
    hideError();
}

function addNode() {
    const name = document.getElementById("node-name").value.trim();
    const age = parseInt(document.getElementById("node-age").value || "21", 10);
    const active = parseInt(document.getElementById("node-active").value, 10);

    if (!name) {
        showError("Please enter a node name.");
        return;
    }
    if (nodes.some((node) => node.name.toLowerCase() === name.toLowerCase())) {
        showError("Node names must be unique.");
        return;
    }

    nodes.push({ name, age, active });
    scenarioTitle = "Custom Social Network";
    scenarioDescription = "User-defined social network for Experiment 9 graph analysis.";
    document.getElementById("node-name").value = "";
    document.getElementById("node-age").value = "";
    renderTokens();
    updateSelects();
    hideError();
}

function addEdge() {
    const source = document.getElementById("edge-source").value;
    const target = document.getElementById("edge-target").value;
    const weight = Math.max(
        0.05,
        Math.min(1, parseFloat(document.getElementById("edge-weight").value || "0.75"))
    );

    if (!source || !target) {
        showError("Please select both source and target nodes.");
        return;
    }
    if (source === target) {
        showError("Self-loops are not allowed for this lab task.");
        return;
    }
    if (
        edges.some(
            (edge) =>
                (edge.source === source && edge.target === target) ||
                (edge.source === target && edge.target === source)
        )
    ) {
        showError("That edge already exists.");
        return;
    }

    edges.push({ source, target, weight: Number(weight.toFixed(2)) });
    scenarioTitle = "Custom Social Network";
    scenarioDescription = "User-defined social network for Experiment 9 graph analysis.";
    renderTokens();
    hideError();
}

function removeNode(name) {
    nodes = nodes.filter((node) => node.name !== name);
    edges = edges.filter((edge) => edge.source !== name && edge.target !== name);
    scenarioTitle = "Custom Social Network";
    scenarioDescription = "User-defined social network for Experiment 9 graph analysis.";
    renderTokens();
    updateSelects();
    hideError();
}

function removeEdge(index) {
    edges.splice(index, 1);
    scenarioTitle = "Custom Social Network";
    scenarioDescription = "User-defined social network for Experiment 9 graph analysis.";
    renderTokens();
    hideError();
}

function renderTokens() {
    const nodeWrap = document.getElementById("nodes-chips");
    nodeWrap.innerHTML = "";
    nodes.forEach((node) => {
        const token = document.createElement("span");
        token.className = "token";
        token.innerHTML =
            `<span class="token-name">${node.name}</span>` +
            `<span class="token-meta">Age ${node.age}, ${node.active ? "Active" : "Inactive"}</span>` +
            `<button class="token-remove" onclick="removeNode('${node.name}')">x</button>`;
        nodeWrap.appendChild(token);
    });

    const edgeWrap = document.getElementById("edges-chips");
    edgeWrap.innerHTML = "";
    edges.forEach((edge, index) => {
        const token = document.createElement("span");
        token.className = "token token-edge";
        token.innerHTML =
            `<span class="token-name">${edge.source} - ${edge.target}</span>` +
            `<span class="token-meta">w=${edge.weight}</span>` +
            `<button class="token-remove" onclick="removeEdge(${index})">x</button>`;
        edgeWrap.appendChild(token);
    });
}

function updateSelects() {
    const ids = ["edge-source", "edge-target", "target-node-select"];
    const names = nodes.map((node) => node.name);

    ids.forEach((id) => {
        const select = document.getElementById(id);
        const placeholder = select.options[0] ? select.options[0].textContent : "Select";
        const previous = select.value;
        select.innerHTML = `<option value="">${placeholder}</option>`;
        names.forEach((name) => {
            const option = document.createElement("option");
            option.value = name;
            option.textContent = name;
            select.appendChild(option);
        });
        if (names.includes(previous)) {
            select.value = previous;
        }
    });
}

async function computeGraph() {
    hideError();

    if (nodes.length < 2) {
        showError("Please add at least two nodes.");
        return;
    }
    if (edges.length < 1) {
        showError("Please add at least one edge.");
        return;
    }

    const computeButton = document.getElementById("btn-compute");
    computeButton.disabled = true;
    computeButton.textContent = "Computing...";

    try {
        const response = await fetch("/api/compute", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nodes,
                edges,
                target_node: document.getElementById("target-node-select").value || nodes[0].name,
                embedding_dim: parseInt(document.getElementById("embedding-dim").value || "4", 10),
                scenario_title: scenarioTitle,
                scenario_description: scenarioDescription,
            }),
        });

        const payload = await response.json();
        if (!response.ok) {
            throw new Error(payload.detail || "Unable to compute graph outputs.");
        }

        resultData = payload;
        renderSummary();
        renderLists();
        renderFeatureTables();
        renderGraphVisual("graph-svg", resultData.graph_layout, resultData.edges, resultData.target_node, false);
        renderGraphVisual(
            "comp-svg",
            resultData.computational_graph.layout,
            resultData.computational_graph.ego_edges,
            resultData.target_node,
            true
        );
        showMatrix("adjacency");
        renderComputationalGraph();
    } catch (error) {
        showError(error.message);
    } finally {
        computeButton.disabled = false;
        computeButton.textContent = "Compute lab output";
    }
}

function renderSummary() {
    const scenario = resultData.scenario;
    const summary = resultData.summary;

    document.getElementById("scenario-title").textContent = scenario.title;
    document.getElementById("scenario-description").textContent = scenario.description;
    document.getElementById("summary-node-count").textContent = summary.node_count;
    document.getElementById("summary-edge-count").textContent = summary.edge_count;
    document.getElementById("summary-density").textContent = summary.density.toFixed(4);
    document.getElementById("summary-degree").textContent = summary.average_degree.toFixed(4);
    document.getElementById("summary-components").textContent = summary.connected_components;
}

function renderLists() {
    const nodeList = document.getElementById("result-nodes");
    nodeList.innerHTML = "";
    resultData.nodes.forEach((node) => {
        const item = document.createElement("li");
        item.textContent = node;
        nodeList.appendChild(item);
    });

    const edgeList = document.getElementById("result-edges");
    edgeList.innerHTML = "";
    resultData.edges.forEach((edge) => {
        const item = document.createElement("li");
        item.textContent = `${edge.source} - ${edge.target} (weight ${edge.weight})`;
        edgeList.appendChild(item);
    });
}

function renderFeatureTables() {
    const nodeBody = document.querySelector("#node-features-table tbody");
    nodeBody.innerHTML = "";
    resultData.node_features.forEach((row) => {
        const tr = document.createElement("tr");
        tr.innerHTML =
            `<td>${row.name}</td>` +
            `<td>${row.age}</td>` +
            `<td>${row.active}</td>` +
            `<td>${row.weighted_degree}</td>` +
            `<td>${row.clustering}</td>`;
        nodeBody.appendChild(tr);
    });

    const edgeBody = document.querySelector("#edge-features-table tbody");
    edgeBody.innerHTML = "";
    resultData.edge_features.forEach((row) => {
        const tr = document.createElement("tr");
        tr.innerHTML =
            `<td>${row.edge}</td>` +
            `<td>${row.weight}</td>` +
            `<td>${row.common_neighbors}</td>`;
        edgeBody.appendChild(tr);
    });
}

function renderGraphVisual(svgId, layout, edgeRows, targetNode, egoOnly) {
    const svg = document.getElementById(svgId);
    svg.innerHTML = "";

    const width = 960;
    const height = 560;

    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    const filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
    filter.setAttribute("id", `${svgId}-shadow`);
    filter.innerHTML =
        '<feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#071018" flood-opacity="0.35"></feDropShadow>';
    defs.appendChild(filter);
    svg.appendChild(defs);

    edgeRows.forEach((edge) => {
        const source = layout[edge.source];
        const target = layout[edge.target];
        if (!source || !target) {
            return;
        }

        const x1 = source.x * width;
        const y1 = source.y * height;
        const x2 = target.x * width;
        const y2 = target.y * height;

        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", x1);
        line.setAttribute("y1", y1);
        line.setAttribute("x2", x2);
        line.setAttribute("y2", y2);
        line.setAttribute("stroke", egoOnly ? "#d97706" : "#4fd1c5");
        line.setAttribute("stroke-width", 2 + edge.weight * 4);
        line.setAttribute("stroke-linecap", "round");
        line.setAttribute("opacity", "0.82");
        svg.appendChild(line);

        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.setAttribute("x", (x1 + x2) / 2);
        label.setAttribute("y", (y1 + y2) / 2 - 8);
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("class", "svg-edge-label");
        label.textContent = edge.weight.toFixed(2);
        svg.appendChild(label);
    });

    Object.entries(layout).forEach(([node, point]) => {
        const x = point.x * width;
        const y = point.y * height;
        const isTarget = node === targetNode;

        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", x);
        circle.setAttribute("cy", y);
        circle.setAttribute("r", isTarget ? 34 : 28);
        circle.setAttribute("fill", isTarget ? "#f97316" : egoOnly ? "#7c3aed" : "#0f766e");
        circle.setAttribute("filter", `url(#${svgId}-shadow)`);
        svg.appendChild(circle);

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", x);
        text.setAttribute("y", y + 4);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("class", "svg-node-label");
        text.textContent = node;
        svg.appendChild(text);
    });
}

function showMatrix(type) {
    if (!resultData) {
        return;
    }

    document.querySelectorAll(".tab-btn").forEach((button) => {
        button.classList.toggle("active", button.dataset.matrix === type);
    });

    const matrix = resultData[`${type}_matrix`];
    const nodeLabels = resultData.matrix_labels.nodes;
    const edgeLabels = resultData.matrix_labels.edges;
    const note = resultData.matrix_notes[type];

    const table = [];
    table.push("<table class=\"matrix-table\"><thead><tr><th></th>");
    if (type === "incidence") {
        edgeLabels.forEach((label, index) => {
            table.push(`<th title="${label}">e${index + 1}</th>`);
        });
    } else {
        nodeLabels.forEach((label) => {
            table.push(`<th>${label}</th>`);
        });
    }
    table.push("</tr></thead><tbody>");

    matrix.forEach((row, rowIndex) => {
        table.push(`<tr><td class="row-label">${nodeLabels[rowIndex]}</td>`);
        row.forEach((value) => {
            const display = Number.isInteger(value) ? value : Number(value).toFixed(2);
            table.push(`<td class="${value !== 0 ? "active-cell" : "zero-cell"}">${display}</td>`);
        });
        table.push("</tr>");
    });
    table.push("</tbody></table>");

    document.getElementById("matrix-display").innerHTML = table.join("");
    document.getElementById("matrix-note").textContent = note;
    document.getElementById("matrix-legend").textContent =
        type === "incidence"
            ? edgeLabels.join(" | ")
            : `Node order: ${nodeLabels.join(" | ")}`;
}

function renderComputationalGraph() {
    const comp = resultData.computational_graph;

    document.getElementById("comp-graph-info").innerHTML =
        `<strong>Target node:</strong> ${comp.target}<br>` +
        `<strong>Neighbors:</strong> ${comp.neighbors.join(", ")}<br>` +
        `<strong>Aggregated features:</strong> [${comp.aggregated_features.join(", ")}]<br>` +
        `<strong>Description:</strong> ${comp.description}`;

    const body = document.querySelector("#message-table tbody");
    body.innerHTML = "";
    comp.message_table.forEach((row) => {
        const tr = document.createElement("tr");
        tr.innerHTML =
            `<td>${row.from}</td>` +
            `<td>${row.normalized_weight}</td>` +
            `<td>[${row.feature_vector.join(", ")}]</td>` +
            `<td>[${row.message_vector.join(", ")}]</td>`;
        body.appendChild(tr);
    });

    document.getElementById("target-highlight").innerHTML =
        `<span class="target-name">${resultData.target_node}</span>` +
        `<span class="target-vector">[ ${resultData.target_embedding.join(" , ")} ]</span>`;

    const bars = document.getElementById("embedding-bars");
    bars.innerHTML = "";
    resultData.target_embedding.forEach((value, index) => {
        const card = document.createElement("div");
        card.className = "bar-card";
        const percentage = Math.max(8, Math.min(100, value * 100));
        card.innerHTML =
            `<div class="bar-label">e${index + 1}</div>` +
            `<div class="bar-track"><div class="bar-fill" style="width:${percentage}%"></div></div>` +
            `<div class="bar-value">${value.toFixed(4)}</div>`;
        bars.appendChild(card);
    });

    const header = document.getElementById("emb-header");
    const bodyRows = document.getElementById("emb-body");
    header.innerHTML = "<th>Node</th>";
    resultData.target_embedding.forEach((_, index) => {
        header.innerHTML += `<th>e${index + 1}</th>`;
    });

    bodyRows.innerHTML = "";
    Object.entries(resultData.all_embeddings).forEach(([node, embedding]) => {
        const row = document.createElement("tr");
        const isTarget = node === resultData.target_node;
        row.innerHTML =
            `<td class="${isTarget ? "target-cell" : ""}">${node}${isTarget ? " <- target" : ""}</td>` +
            embedding.map((value) => `<td>${Number(value).toFixed(4)}</td>`).join("");
        bodyRows.appendChild(row);
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("node-name").addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            addNode();
        }
    });
    document.getElementById("node-age").addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            addNode();
        }
    });
    document.getElementById("edge-weight").addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            addEdge();
        }
    });

    loadDemo();
    await computeGraph();
});
