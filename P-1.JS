const $ = s => document.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));

/* =====================================================
   Idea: the algorithm runs instantly and RECORDS the order
   of visited cells + the final path. A separate function
   then REPLAYS that record as an animation.
   ===================================================== */
const small = innerWidth < 600;
const CELL = small ? 16 : 22;
const cols = Math.min(40, Math.floor((Math.min(innerWidth, 1000) - 40) / CELL));
const rows = small ? 22 : 20;

const gridEl = $('#grid');
gridEl.style.gridTemplateColumns = `repeat(${cols}, ${CELL}px)`;
gridEl.style.gridAutoRows = CELL + 'px';

let start = { r: Math.floor(rows / 2), c: Math.floor(cols / 5) };
let end   = { r: Math.floor(rows / 2), c: Math.floor(cols * 4 / 5) };

// data[r][c] = { wall, vis, path, el }
const data = [];
for (let r = 0; r < rows; r++) {
  data.push([]);
  for (let c = 0; c < cols; c++) {
    const el = document.createElement('div');
    el.className = 'cell';
    el.dataset.r = r; el.dataset.c = c;
    gridEl.appendChild(el);
    data[r].push({ wall: false, vis: false, path: false, el });
  }
}

function render(r, c) {
  const d = data[r][c];
  let cls = 'cell';
  if (d.vis) cls += ' visited';
  if (d.path) cls += ' path';
  if (d.wall) cls += ' wall';
  if (r === start.r && c === start.c) cls += ' start';
  if (r === end.r && c === end.c) cls += ' end';
  d.el.className = cls;
}
function renderAll() { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) render(r, c); }

const isStart = (r, c) => r === start.r && c === start.c;
const isEnd = (r, c) => r === end.r && c === end.c;

let running = false;
function applyTool(r, c) {
  if (running) return;
  const tool = document.querySelector('input[name=tool]:checked').value;
  const d = data[r][c];
  if (tool === 'start') {
    if (isEnd(r, c) || d.wall) return;
    const o = start; start = { r, c }; render(o.r, o.c);
  } else if (tool === 'end') {
    if (isStart(r, c) || d.wall) return;
    const o = end; end = { r, c }; render(o.r, o.c);
  } else if (!isStart(r, c) && !isEnd(r, c)) {
    if (tool === 'wall') d.wall = true;
    if (tool === 'erase') d.wall = false;
  }
  render(r, c);
}

// Pointer events work for mouse AND touch
let painting = false;
function cellFromPoint(x, y) {
  const el = document.elementFromPoint(x, y);
  return el && el.classList.contains('cell') ? el : null;
}
gridEl.addEventListener('pointerdown', e => {
  const el = cellFromPoint(e.clientX, e.clientY);
  if (!el) return;
  painting = true;
  applyTool(+el.dataset.r, +el.dataset.c);
});
gridEl.addEventListener('pointermove', e => {
  if (!painting) return;
  const el = cellFromPoint(e.clientX, e.clientY);
  if (el) applyTool(+el.dataset.r, +el.dataset.c);
});
addEventListener('pointerup', () => painting = false);

/* ---------- The algorithms (pure logic, no drawing) ---------- */
function search(algo) {
  const key = (r, c) => r * cols + c;
  const S = key(start.r, start.c), E = key(end.r, end.c);
  const prev = new Array(rows * cols).fill(-1);
  const order = [];
  let found = false;

  const nbrs = k => {
    const r = (k / cols) | 0, c = k % cols, out = [];
    for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !data[nr][nc].wall) out.push(key(nr, nc));
    }
    return out;
  };

  if (algo === 'bfs') {                       // queue: explores level by level
    const seen = new Set([S]); const q = [S]; let h = 0;
    while (h < q.length) {
      const k = q[h++]; order.push(k);
      if (k === E) { found = true; break; }
      for (const n of nbrs(k)) if (!seen.has(n)) { seen.add(n); prev[n] = k; q.push(n); }
    }
  } else if (algo === 'dfs') {                // stack: dives deep first
    const seen = new Set(); const st = [[S, -1]];
    while (st.length) {
      const [k, p] = st.pop();
      if (seen.has(k)) continue;
      seen.add(k); prev[k] = p; order.push(k);
      if (k === E) { found = true; break; }
      for (const n of nbrs(k).reverse()) if (!seen.has(n)) st.push([n, k]);
    }
  }

  const path = [];
  if (found) for (let k = E; k !== -1; k = prev[k]) path.push(k);
  path.reverse();
  return { order, path, found };
}

/* ---------- Animation (replays the recorded steps) ---------- */
let pToken = 0;
const pDelay = () => Math.max(1, Math.round((101 - $('#speed').value) * 0.8));
const batch = () => ($('#speed').value > 90 ? 5 : $('#speed').value > 80 ? 2 : 1);

function setPathUI(on) {
  running = on;
  $('#runBtn').disabled = on;
  $('#clearPathBtn').disabled = on;
  $('#mazeBtn').disabled = on;
  $('#algo').disabled = on;
}
function stopPath() { pToken++; if (running) setPathUI(false); }

function clearSearch() {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    data[r][c].vis = false; data[r][c].path = false; render(r, c);
  }
  $('#stVisited').textContent = 0; $('#stPath').textContent = 0; $('#stMsg').textContent = '';
}

async function runSearch() {
  clearSearch();
  const my = ++pToken;
  const { order, path, found } = search($('#algo').value);
  setPathUI(true);

  let count = 0;
  for (let i = 0; i < order.length; i += batch()) {
    if (my !== pToken) return;
    for (let j = i; j < Math.min(i + batch(), order.length); j++) {
      const k = order[j], r = (k / cols) | 0, c = k % cols;
      data[r][c].vis = true; render(r, c); count++;
    }
    $('#stVisited').textContent = count;
    await wait(pDelay());
  }
  if (found) {
    for (const k of path) {
      if (my !== pToken) return;
      const r = (k / cols) | 0, c = k % cols;
      data[r][c].path = true; render(r, c);
      await wait(25);
    }
    $('#stPath').textContent = path.length - 1;
    $('#stMsg').textContent = 'Path found';
  } else {
    $('#stMsg').textContent = 'No path found. The end is blocked!';
  }
  setPathUI(false);
}

$('#runBtn').addEventListener('click', runSearch);
$('#clearPathBtn').addEventListener('click', clearSearch);
$('#resetBtn').addEventListener('click', () => {
  stopPath();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    Object.assign(data[r][c], { wall: false, vis: false, path: false });
  }
  start = { r: Math.floor(rows / 2), c: Math.floor(cols / 5) };
  end = { r: Math.floor(rows / 2), c: Math.floor(cols * 4 / 5) };
  renderAll(); clearSearch();
});
$('#mazeBtn').addEventListener('click', () => {
  clearSearch();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const d = data[r][c];
    d.wall = !isStart(r, c) && !isEnd(r, c) && Math.random() < 0.28;
    render(r, c);
  }
});

const algoInfo = {
  bfs: '<b>BFS</b> (queue). Explores level by level, like a ripple. Always finds the shortest path when every step costs the same. Time O(V+E).',
  dfs: '<b>DFS</b> (stack). Dives deep along one route before backing up. Does NOT guarantee the shortest path. Time O(V+E).'
};
function showAlgoInfo() { $('#algoInfo').innerHTML = algoInfo[$('#algo').value]; }
$('#algo').addEventListener('change', showAlgoInfo);
showAlgoInfo(); renderAll();