/*
 * Pathfinding Visualizer: user interface.
 * Builds the grid, handles mouse/touch drawing, and animates the results
 * returned by the algorithms in algorithms.js.
 */

const CELL_SIZE = window.innerWidth < 600 ? 20 : 25; // smaller cells on phones
const WEIGHT_COST = 5;
const SPEEDS = {
  fast: { delay: 5, perStep: 4 },
  medium: { delay: 12, perStep: 1 },
  slow: { delay: 40, perStep: 1 },
};
const DESCRIPTIONS = {
  astar: 'A* is guided by an estimate of the remaining distance, so it heads toward the target and explores far fewer cells. Uses weights and guarantees the shortest path.',
  dijkstra: "Dijkstra's algorithm expands outward by total cost, always exploring the cheapest cell next. Uses weights and guarantees the shortest path.",
  bfs: 'Breadth-first search explores in rings, one step at a time. Guarantees the shortest path, but ignores weights.',
  dfs: 'Depth-first search follows one direction as far as it can, then backtracks. Ignores weights and does not guarantee the shortest path.',
};

// ---------- State ----------
const gridEl = document.getElementById('grid');
let rows, cols;
let grid = [];               // grid[row][col] = { row, col, isWall, weight, el }
let start, end;              // { row, col }
let busy = false;            // true while an animation is running
let hasRun = false;          // after the first run, edits update the path instantly
let dragging = null;         // 'start' | 'end' | 'draw' | null
let drawValue = true;        // whether this drag adds or erases walls/weights

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const makeOdd = (n) => (n % 2 === 0 ? n - 1 : n);

// ---------- Building the grid ----------
function createGrid() {
  const usedHeight = document.querySelector('header').offsetHeight +
    document.querySelector('.info').offsetHeight +
    document.querySelector('footer').offsetHeight + 40;
  // Odd dimensions keep the maze generator's walls and gaps lined up.
  cols = Math.max(11, makeOdd(Math.floor((window.innerWidth - 48) / CELL_SIZE)));
  rows = Math.max(11, makeOdd(Math.floor((window.innerHeight - usedHeight) / CELL_SIZE)));

  start = { row: makeOdd(Math.floor(rows / 2)), col: makeOdd(Math.floor(cols / 4)) };
  end = { row: start.row, col: makeOdd(Math.floor((cols * 3) / 4)) };

  gridEl.style.setProperty('--size', CELL_SIZE + 'px');
  gridEl.style.gridTemplateColumns = `repeat(${cols}, ${CELL_SIZE}px)`;
  gridEl.innerHTML = '';
  grid = [];

  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const el = document.createElement('div');
      el.className = 'cell';
      el.dataset.row = r;
      el.dataset.col = c;
      gridEl.appendChild(el);
      row.push({ row: r, col: c, isWall: false, weight: 1, el });
    }
    grid.push(row);
  }
  markEndpoints();
}

const isStart = (cell) => cell.row === start.row && cell.col === start.col;
const isEnd = (cell) => cell.row === end.row && cell.col === end.col;

function markEndpoints() {
  for (const row of grid) {
    for (const cell of row) {
      cell.el.classList.toggle('start', isStart(cell));
      cell.el.classList.toggle('end', isEnd(cell));
    }
  }
}

function setWall(cell, isWall, instant = false) {
  cell.isWall = isWall;
  if (isWall) cell.weight = 1;
  cell.el.classList.toggle('wall', isWall);
  cell.el.classList.toggle('instant', instant);
  if (isWall) cell.el.classList.remove('weight');
}

function setWeight(cell, hasWeight) {
  cell.weight = hasWeight ? WEIGHT_COST : 1;
  cell.el.classList.toggle('weight', hasWeight);
  if (hasWeight) setWall(cell, false);
}

// ---------- Clearing ----------
function clearPath() {
  for (const row of grid) {
    for (const cell of row) cell.el.classList.remove('visited', 'path', 'instant');
  }
  updateStats(null);
}

function clearBoard() {
  for (const row of grid) {
    for (const cell of row) {
      setWall(cell, false);
      setWeight(cell, false);
    }
  }
  hasRun = false;
  clearPath();
}

// ---------- Running an algorithm ----------
function runSearch() {
  const algorithm = ALGORITHMS[$('algorithm').value];
  const t0 = performance.now();
  const result = algorithm.run(grid, start, end);
  const elapsed = performance.now() - t0;
  return { ...result, elapsed };
}

async function visualize() {
  if (busy) return;
  setBusy(true);
  clearPath();
  const { visited, path, elapsed } = runSearch();
  const { delay, perStep } = SPEEDS[$('speed').value];

  // Animate the exploration, a few cells at a time.
  for (let i = 0; i < visited.length; i++) {
    const cell = visited[i];
    if (!isStart(cell) && !isEnd(cell)) cell.el.classList.add('visited');
    $('statVisited').textContent = i + 1;
    if (i % perStep === 0) await sleep(delay);
  }
  // Then trace the final path.
  for (const cell of path) {
    if (!isStart(cell) && !isEnd(cell)) {
      cell.el.classList.remove('visited');
      cell.el.classList.add('path');
    }
    await sleep(30);
  }
  updateStats({ visited, path, elapsed });
  hasRun = true;
  setBusy(false);
}

// After the first run, redraw the result instantly whenever the board changes.
function instantRerun() {
  if (!hasRun || busy) return;
  clearPath();
  const result = runSearch();
  for (const cell of result.visited) {
    if (!isStart(cell) && !isEnd(cell)) cell.el.classList.add('visited', 'instant');
  }
  for (const cell of result.path) {
    if (!isStart(cell) && !isEnd(cell)) {
      cell.el.classList.remove('visited');
      cell.el.classList.add('path', 'instant');
    }
  }
  updateStats(result);
}

function updateStats(result) {
  const algoKey = $('algorithm').value;
  const desc = $('description');
  desc.classList.remove('warn');
  desc.textContent = DESCRIPTIONS[algoKey];

  if (!result) {
    ['statVisited', 'statLength', 'statCost', 'statTime'].forEach((id) => ($(id).textContent = '0'));
    const hasWeights = grid.some((row) => row.some((c) => c.weight > 1));
    if (hasWeights && !ALGORITHMS[algoKey].weighted) {
      desc.textContent += ' (Weights on the board will be treated as normal cells.)';
      desc.classList.add('warn');
    }
    return;
  }
  $('statVisited').textContent = result.visited.length;
  $('statTime').textContent = result.elapsed.toFixed(2);
  if (result.path.length === 0) {
    $('statLength').textContent = '—';
    $('statCost').textContent = '—';
    desc.textContent = 'No path found: the target is completely walled off.';
    desc.classList.add('warn');
  } else {
    $('statLength').textContent = result.path.length - 1;
    $('statCost').textContent = pathCost(result.path);
  }
}

async function generateMaze() {
  if (busy) return;
  clearBoard();
  setBusy(true);
  const walls = recursiveDivisionMaze(rows, cols, start, end);
  for (let i = 0; i < walls.length; i++) {
    const [r, c] = walls[i];
    setWall(grid[r][c], true);
    if (i % 3 === 0) await sleep(4);
  }
  setBusy(false);
}

function setBusy(value) {
  busy = value;
  document.querySelectorAll('button, select').forEach((el) => (el.disabled = value));
}

// ---------- Mouse and touch input ----------
function cellFromEvent(e) {
  const el = document.elementFromPoint(e.clientX, e.clientY);
  if (!el || !el.classList.contains('cell')) return null;
  return grid[+el.dataset.row][+el.dataset.col];
}

function paint(cell) {
  if (isStart(cell) || isEnd(cell)) return;
  if ($('drawMode').value === 'wall') setWall(cell, drawValue, hasRun);
  else setWeight(cell, drawValue);
}

gridEl.addEventListener('pointerdown', (e) => {
  if (busy) return;
  const cell = cellFromEvent(e);
  if (!cell) return;
  e.preventDefault();
  if (isStart(cell)) dragging = 'start';
  else if (isEnd(cell)) dragging = 'end';
  else {
    dragging = 'draw';
    // Clicking a filled cell erases; clicking an empty cell draws.
    drawValue = $('drawMode').value === 'wall' ? !cell.isWall : cell.weight === 1;
    paint(cell);
    instantRerun();
  }
});

gridEl.addEventListener('pointermove', (e) => {
  if (!dragging || busy) return;
  const cell = cellFromEvent(e);
  if (!cell) return;
  if (dragging === 'draw') {
    paint(cell);
    instantRerun();
  } else if (!cell.isWall && !isStart(cell) && !isEnd(cell)) {
    if (dragging === 'start') start = { row: cell.row, col: cell.col };
    else end = { row: cell.row, col: cell.col };
    markEndpoints();
    instantRerun();
  }
});

window.addEventListener('pointerup', () => (dragging = null));

// ---------- Buttons ----------
$('visualize').addEventListener('click', visualize);
$('maze').addEventListener('click', generateMaze);
$('clearPath').addEventListener('click', () => { hasRun = false; clearPath(); });
$('clearBoard').addEventListener('click', clearBoard);
$('algorithm').addEventListener('change', () => (hasRun ? instantRerun() : updateStats(null)));
$('drawMode').addEventListener('change', () => { if (!hasRun) updateStats(null); });

createGrid();
updateStats(null);
