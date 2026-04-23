// ---- State ----
let nodes = [];
let edges = [];
let resultData = null;

// ---- Demo Data ----
function loadDemo() {
    nodes = [
        { name: "Alice", age: 25, active: 1 },
        { name: "Bob", age: 30, active: 0 },
        { name: "Charlie", age: 22, active: 1 },
        { name: "David", age: 28, active: 1 },
        { name: "Eve", age: 24, active: 0 }
    ];
    edges = [
        { source: "Alice", target: "Bob", weight: 0.8 },
        { source: "Alice", target: "Charlie", weight: 0.5 },
        { source: "Bob", target: "David", weight: 0.9 },
        { source: "Charlie", target: "Eve", weight: 0.2 },
        { source: "David", target: "Eve", weight: 0.7 }
    ];
    renderChips();
    updateSelects();
    document.getElementById('target-node-select').value = "Alice";
    hideError();
}

// ---- Add Node ----
function addNode() {
    const name = document.getElementById('node-name').value.trim();
    const age = parseInt(document.getElementById('node-age').value) || 25;
    const active = parseInt(document.getElementById('node-active').value);

    if (!name) { showError("Please enter a node name."); return; }
    if (nodes.find(n => n.name.toLowerCase() === name.toLowerCase())) { showError("Node already exists."); return; }

    nodes.push({ name, age, active });
    document.getElementById('node-name').value = '';
    document.getElementById('node-age').value = '';
    renderChips();
    updateSelects();
    hideError();
}

// ---- Add Edge ----
function addEdge() {
    const source = document.getElementById('edge-source').value;
    const target = document.getElementById('edge-target').value;
    const weight = parseFloat(document.getElementById('edge-weight').value) || 0.5;

    if (!source || !target) { showError("Select both source and target nodes."); return; }
    if (source === target) { showError("Source and target must be different."); return; }
    if (edges.find(e => (e.source === source && e.target === target) || (e.source === target && e.target === source))) {
        showError("This edge already exists."); return;
    }

    edges.push({ source, target, weight: Math.max(0, Math.min(1, weight)) });
    renderChips();
    hideError();
}

// ---- Remove ----
function removeNode(name) {
    nodes = nodes.filter(n => n.name !== name);
    edges = edges.filter(e => e.source !== name && e.target !== name);
    renderChips();
    updateSelects();
}

function removeEdge(idx) {
    edges.splice(idx, 1);
    renderChips();
}

// ---- Render Chips ----
function renderChips() {
    const nc = document.getElementById('nodes-chips');
    nc.innerHTML = '';
    nodes.forEach(n => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.innerHTML = `${n.name} <span class="chip-detail">(${n.age}, ${n.active ? 'Active' : 'Inactive'})</span> <span class="chip-remove" onclick="removeNode('${n.name}')">&times;</span>`;
        nc.appendChild(chip);
    });

    const ec = document.getElementById('edges-chips');
    ec.innerHTML = '';
    edges.forEach((e, i) => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.innerHTML = `${e.source} &harr; ${e.target} <span class="chip-detail">(${e.weight})</span> <span class="chip-remove" onclick="removeEdge(${i})">&times;</span>`;
        ec.appendChild(chip);
    });
}

// ---- Update Selects ----
function updateSelects() {
    const names = nodes.map(n => n.name);
    ['edge-source', 'edge-target', 'target-node-select'].forEach(id => {
        const sel = document.getElementById(id);
        const prev = sel.value;
        const placeholder = sel.options[0].text;
        sel.innerHTML = `<option value="">${placeholder}</option>`;
        names.forEach(name => {
            const opt = document.createElement('option');
            opt.value = name;
            opt.textContent = name;
            sel.appendChild(opt);
        });
        if (names.includes(prev)) sel.value = prev;
    });
}

// ---- Error ----
function showError(msg) {
    const el = document.getElementById('error-msg');
    el.textContent = msg;
    el.style.display = 'block';
}
function hideError() {
    document.getElementById('error-msg').style.display = 'none';
}

// ---- Compute ----
async function computeGraph() {
    hideError();
    if (nodes.length < 2) { showError("Add at least 2 nodes."); return; }
    if (edges.length < 1) { showError("Add at least 1 edge."); return; }

    const targetNode = document.getElementById('target-node-select').value || nodes[0].name;
    const embDim = parseInt(document.getElementById('embedding-dim').value) || 4;

    const btn = document.getElementById('btn-compute');
    btn.textContent = "Computing...";
    btn.disabled = true;

    try {
        const resp = await fetch('/api/compute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nodes: nodes,
                edges: edges,
                target_node: targetNode,
                embedding_dim: embDim,
            })
        });

        if (!resp.ok) {
            const err = await resp.text();
            throw new Error(err);
        }

        resultData = await resp.json();
        renderResults();
        document.getElementById('results').style.display = 'block';
        document.getElementById('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
        showError("Computation failed: " + e.message);
    } finally {
        btn.textContent = "\u25B6 Compute Graph";
        btn.disabled = false;
    }
}

// ---- Render Results ----
function renderResults() {
    // Task 1: Nodes & Edges
    const nl = document.getElementById('result-nodes');
    nl.innerHTML = '';
    resultData.nodes.forEach(n => {
        const li = document.createElement('li');
        li.textContent = n;
        nl.appendChild(li);
    });

    const el = document.getElementById('result-edges');
    el.innerHTML = '';
    resultData.edges.forEach(e => {
        const li = document.createElement('li');
        li.textContent = `${e[0]} \u2194 ${e[1]}`;
        el.appendChild(li);
    });

    // Task 2: Features
    const nfTbody = document.querySelector('#node-features-table tbody');
    nfTbody.innerHTML = '';
    for (const [name, feats] of Object.entries(resultData.node_features)) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${name}</td><td>${feats.age}</td><td>${feats.active ? 'Yes' : 'No'}</td>`;
        nfTbody.appendChild(tr);
    }

    const efTbody = document.querySelector('#edge-features-table tbody');
    efTbody.innerHTML = '';
    resultData.edge_features.forEach(ef => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${ef.edge[0]} \u2194 ${ef.edge[1]}</td><td>${ef.weight}</td>`;
        efTbody.appendChild(tr);
    });

    // Task 3: Matrices
    showMatrix('adjacency');

    // Task 4: Embedding
    const cg = resultData.computational_graph;
    document.getElementById('comp-graph-info').innerHTML =
        `<strong>Target Node:</strong> ${cg.target}<br>` +
        `<strong>Neighbors:</strong> ${cg.neighbors.join(', ')}<br>` +
        `<strong>Aggregated Features (after message passing):</strong> [${cg.aggregated_features.map(v => v.toFixed(4)).join(', ')}]<br>` +
        `<strong>Process:</strong> ${cg.description}`;

    // All embeddings table
    const embHeader = document.getElementById('emb-header');
    const embBody = document.getElementById('emb-body');
    const dim = resultData.target_embedding.length;
    embHeader.innerHTML = '<th>Node</th>' + Array.from({ length: dim }, (_, i) => `<th>d${i + 1}</th>`).join('');
    embBody.innerHTML = '';
    for (const [name, emb] of Object.entries(resultData.all_embeddings)) {
        const tr = document.createElement('tr');
        const isTarget = name === resultData.target_node;
        tr.style.background = isTarget ? 'rgba(139,92,246,0.1)' : '';
        tr.innerHTML = `<td style="font-weight:${isTarget ? '700' : '400'};color:${isTarget ? '#c084fc' : 'inherit'}">${name}${isTarget ? ' \u2190' : ''}</td>` +
            emb.map(v => `<td>${v.toFixed(4)}</td>`).join('');
        embBody.appendChild(tr);
    }

    // Target highlight
    document.getElementById('target-highlight').innerHTML =
        `<div class="target-label">Target: <strong>${resultData.target_node}</strong> embedding</div>` +
        `<div class="target-values">[ ${resultData.target_embedding.map(v => v.toFixed(4)).join(' , ')} ]</div>`;
}

// ---- Show Matrix ----
function showMatrix(type) {
    if (!resultData) return;

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-matrix') === type);
    });

    const matrix = resultData[`${type}_matrix`];
    const nodeLabels = resultData.nodes;
    const container = document.getElementById('matrix-display');

    // Build an HTML table with row/col labels
    let html = '<table class="matrix-table"><thead><tr><th></th>';

    if (type === 'incidence') {
        // Columns are edges for incidence matrix
        const edgeLabels = resultData.edges;
        for (let i = 0; i < edgeLabels.length; i++) {
            html += `<th>e${i + 1}</th>`;
        }
    } else {
        nodeLabels.forEach(n => { html += `<th>${n}</th>`; });
    }
    html += '</tr></thead><tbody>';

    matrix.forEach((row, ri) => {
        html += `<tr><td class="row-label">${nodeLabels[ri]}</td>`;
        row.forEach(val => {
            const display = Number.isInteger(val) ? val : parseFloat(val.toFixed(2));
            const cls = val !== 0 ? 'cell-nonzero' : 'cell-zero';
            html += `<td class="${cls}">${display}</td>`;
        });
        html += '</tr>';
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// ---- Enter key support ----
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('node-name').addEventListener('keydown', e => { if (e.key === 'Enter') addNode(); });
    document.getElementById('node-age').addEventListener('keydown', e => { if (e.key === 'Enter') addNode(); });
    document.getElementById('edge-weight').addEventListener('keydown', e => { if (e.key === 'Enter') addEdge(); });
});
