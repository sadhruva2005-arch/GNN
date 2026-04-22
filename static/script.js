let graphData = null;

async function fetchData() {
    try {
        const response = await fetch('/api/graph-data');
        graphData = await response.json();
        renderData();
    } catch (e) {
        console.error('Failed to fetch graph data. Make sure backend is running.', e);
        document.getElementById('nodes-list').innerHTML = `<li style="color:red">Failed to load data</li>`;
    }
}

function renderData() {
    // Render Nodes
    const nodesList = document.getElementById('nodes-list');
    nodesList.innerHTML = '';
    graphData.nodes.forEach(n => {
        const li = document.createElement('li');
        li.textContent = n;
        nodesList.appendChild(li);
    });

    // Render Edges
    const edgesList = document.getElementById('edges-list');
    edgesList.innerHTML = '';
    graphData.edges.forEach(e => {
        const li = document.createElement('li');
        li.textContent = `${e[0]} <-> ${e[1]}`;
        edgesList.appendChild(li);
    });

    // Render Features
    document.getElementById('node-features').textContent = JSON.stringify(graphData.node_features, null, 2);
    document.getElementById('edge-features').textContent = JSON.stringify(graphData.edge_features, null, 2);

    // Initial Matrix
    showMatrix('adjacency');

    // Embedding
    document.getElementById('target-node').textContent = graphData.target_node;
    const embContainer = document.getElementById('target-embedding');
    embContainer.innerHTML = '';
    graphData.node_embedding.forEach(val => {
        const span = document.createElement('span');
        span.textContent = val.toFixed(4);
        embContainer.appendChild(span);
    });
}

function showMatrix(type) {
    if (!graphData) return;

    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        if (btn.textContent.toLowerCase().includes(type)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    const matrix = graphData[`${type}_matrix`];
    const container = document.getElementById('matrix-display');
    container.innerHTML = '';
    
    matrix.forEach(row => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'matrix-row';
        row.forEach(val => {
            const cell = document.createElement('div');
            cell.className = 'matrix-cell';
            // Format numbers nicely
            cell.textContent = Number.isInteger(val) ? val : val.toFixed(2);
            rowDiv.appendChild(cell);
        });
        container.appendChild(rowDiv);
    });
}

// Initialize
fetchData();
