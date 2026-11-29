/*
 * Pathfinding algorithms.
 *
 * Every search function takes the same input and returns the same shape:
 *   grid  - 2D array of cells: { row, col, isWall, weight }
 *   start - { row, col }
 *   end   - { row, col }
 * returns { visited: [cells in the order they were explored], path: [cells from start to end] }
 *
 * Keeping the algorithms separate from the drawing code means they can be
 * tested on their own (see tests.js) and the UI just animates the result.
 */

// The four directions we can move: up, right, down, left (no diagonals).
const DIRECTIONS = [[-1, 0], [0, 1], [1, 0], [0, -1]];

function getNeighbors(grid, cell) {
  const neighbors = [];
  for (const [dr, dc] of DIRECTIONS) {
    const r = cell.row + dr;
    const c = cell.col + dc;
    if (r >= 0 && r < grid.length && c >= 0 && c < grid[0].length && !grid[r][c].isWall) {
      neighbors.push(grid[r][c]);
    }
  }
  return neighbors;
}

// Builds a unique string key for a cell so it can be stored in a Map or Set.
function key(cell) {
  return cell.row + ',' + cell.col;
}

// Walks backwards from the end using the "came from" links to rebuild the path.
function buildPath(cameFrom, endCell) {
  const path = [];
  let current = endCell;
  while (current) {
    path.unshift(current);
    current = cameFrom.get(key(current));
  }
  return path;
}

/* ---------- Breadth-First Search (BFS) ----------
 * Explores in "rings" outward from the start, using a queue (first in, first out).
 * Guarantees the shortest path when every step costs the same. Ignores weights. */
function bfs(grid, start, end) {
  const startCell = grid[start.row][start.col];
  const endCell = grid[end.row][end.col];
  const visited = [];
  const seen = new Set([key(startCell)]);
  const cameFrom = new Map();
  const queue = [startCell];
  let head = 0; // index of the front of the queue (faster than queue.shift())

  while (head < queue.length) {
    const current = queue[head++];
    visited.push(current);
    if (current === endCell) {
      return { visited, path: buildPath(cameFrom, endCell) };
    }
    for (const next of getNeighbors(grid, current)) {
      if (!seen.has(key(next))) {
        seen.add(key(next));
        cameFrom.set(key(next), current);
        queue.push(next);
      }
    }
  }
  return { visited, path: [] }; // end is unreachable
}

/* ---------- Depth-First Search (DFS) ----------
 * Follows one direction as far as possible before backtracking, using a stack
 * (last in, first out). Finds *a* path, but usually not the shortest one. */
function dfs(grid, start, end) {
  const startCell = grid[start.row][start.col];
  const endCell = grid[end.row][end.col];
  const visited = [];
  const seen = new Set();
  const cameFrom = new Map();
  const stack = [startCell];

  while (stack.length > 0) {
    const current = stack.pop();
    if (seen.has(key(current))) continue;
    seen.add(key(current));
    visited.push(current);
    if (current === endCell) {
      return { visited, path: buildPath(cameFrom, endCell) };
    }
    // Push neighbors in reverse so the search tries "up" first, then right, down, left.
    const neighbors = getNeighbors(grid, current).reverse();
    for (const next of neighbors) {
      if (!seen.has(key(next))) {
        cameFrom.set(key(next), current);
        stack.push(next);
      }
    }
  }
  return { visited, path: [] };
}

/* ---------- Min-heap (priority queue) ----------
 * Always hands back the item with the smallest priority in O(log n) time.
 * Dijkstra's algorithm and A* both rely on this to pick the "closest" cell next. */
class MinHeap {
  constructor() {
    this.items = [];
  }
  get size() {
    return this.items.length;
  }
  push(item, priority) {
    this.items.push({ item, priority });
    this.bubbleUp(this.items.length - 1);
  }
  pop() {
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      this.sinkDown(0);
    }
    return top.item;
  }
  bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.items[i].priority >= this.items[parent].priority) break;
      [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
      i = parent;
    }
  }
  sinkDown(i) {
    const n = this.items.length;
    while (true) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let smallest = i;
      if (left < n && this.items[left].priority < this.items[smallest].priority) smallest = left;
      if (right < n && this.items[right].priority < this.items[smallest].priority) smallest = right;
      if (smallest === i) break;
      [this.items[i], this.items[smallest]] = [this.items[smallest], this.items[i]];
      i = smallest;
    }
  }
}

/* ---------- Shared engine for Dijkstra's algorithm and A* ----------
 * Both algorithms keep track of the cheapest known cost to reach each cell.
 * The only difference is the priority used to pick the next cell:
 *   Dijkstra: cost so far
 *   A*:       cost so far + estimated distance remaining (the "heuristic")
 */
function weightedSearch(grid, start, end, heuristic) {
  const startCell = grid[start.row][start.col];
  const endCell = grid[end.row][end.col];
  const visited = [];
  const done = new Set();
  const cost = new Map([[key(startCell), 0]]);
  const cameFrom = new Map();
  const heap = new MinHeap();
  heap.push(startCell, heuristic(startCell, endCell));

  while (heap.size > 0) {
    const current = heap.pop();
    if (done.has(key(current))) continue; // stale entry: we already found a cheaper route
    done.add(key(current));
    visited.push(current);
    if (current === endCell) {
      return { visited, path: buildPath(cameFrom, endCell) };
    }
    for (const next of getNeighbors(grid, current)) {
      if (done.has(key(next))) continue;
      const newCost = cost.get(key(current)) + next.weight; // stepping onto a cell costs its weight
      if (!cost.has(key(next)) || newCost < cost.get(key(next))) {
        cost.set(key(next), newCost);
        cameFrom.set(key(next), current);
        heap.push(next, newCost + heuristic(next, endCell));
      }
    }
  }
  return { visited, path: [] };
}

function dijkstra(grid, start, end) {
  return weightedSearch(grid, start, end, () => 0);
}

// Manhattan distance: the number of up/down/left/right steps between two cells.
// It never overestimates the true cost (every step costs at least 1), so A* still finds the shortest path.
function manhattan(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function aStar(grid, start, end) {
  return weightedSearch(grid, start, end, manhattan);
}

// Total cost of walking a path (the first cell is where you start, so it's free).
function pathCost(path) {
  return path.slice(1).reduce((sum, cell) => sum + cell.weight, 0);
}

/* ---------- Maze generation: recursive division ----------
 * Starts with an empty room, draws a wall across it with one gap, then repeats
 * on each half until the rooms are too small. Returns the wall cells in the
 * order they were placed so the UI can animate the maze being drawn. */
function recursiveDivisionMaze(rows, cols, start, end) {
  const walls = [];
  const isProtected = (r, c) =>
    (r === start.row && c === start.col) || (r === end.row && c === end.col);

  // Outer border
  for (let c = 0; c < cols; c++) { walls.push([0, c]); walls.push([rows - 1, c]); }
  for (let r = 1; r < rows - 1; r++) { walls.push([r, 0]); walls.push([r, cols - 1]); }

  const randomEven = (min, max) => {
    const options = [];
    for (let i = min; i <= max; i++) if (i % 2 === 0) options.push(i);
    return options[Math.floor(Math.random() * options.length)];
  };
  const randomOdd = (min, max) => {
    const options = [];
    for (let i = min; i <= max; i++) if (i % 2 === 1) options.push(i);
    return options[Math.floor(Math.random() * options.length)];
  };

  function divide(top, left, bottom, right) {
    const height = bottom - top + 1;
    const width = right - left + 1;
    if (height < 3 || width < 3) return;

    const horizontal = height > width || (height === width && Math.random() < 0.5);
    if (horizontal) {
      const wallRow = randomEven(top + 1, bottom - 1);
      if (wallRow === undefined) return;
      const gapCol = randomOdd(left, right);
      for (let c = left; c <= right; c++) if (c !== gapCol) walls.push([wallRow, c]);
      divide(top, left, wallRow - 1, right);
      divide(wallRow + 1, left, bottom, right);
    } else {
      const wallCol = randomEven(left + 1, right - 1);
      if (wallCol === undefined) return;
      const gapRow = randomOdd(top, bottom);
      for (let r = top; r <= bottom; r++) if (r !== gapRow) walls.push([r, wallCol]);
      divide(top, left, bottom, wallCol - 1);
      divide(top, wallCol + 1, bottom, right);
    }
  }

  divide(1, 1, rows - 2, cols - 2);
  return walls.filter(([r, c]) => !isProtected(r, c));
}

const ALGORITHMS = {
  astar: { name: 'A* Search', run: aStar, weighted: true, shortest: true },
  dijkstra: { name: "Dijkstra's Algorithm", run: dijkstra, weighted: true, shortest: true },
  bfs: { name: 'Breadth-First Search', run: bfs, weighted: false, shortest: true },
  dfs: { name: 'Depth-First Search', run: dfs, weighted: false, shortest: false },
};

// Lets tests.js load this file in Node.js; browsers ignore it.
if (typeof module !== 'undefined') {
  module.exports = { bfs, dfs, dijkstra, aStar, pathCost, recursiveDivisionMaze, MinHeap, ALGORITHMS };
}
