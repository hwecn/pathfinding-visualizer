// Run with: node tests.js
const { bfs, dfs, dijkstra, aStar, pathCost, recursiveDivisionMaze, MinHeap } = require('./algorithms.js');

let passed = 0, failed = 0;
function check(name, condition) {
  if (condition) { passed++; console.log('  ✓ ' + name); }
  else { failed++; console.log('  ✗ ' + name); }
}

// Builds a grid from a picture: '#' = wall, 'w' = weight 5, S = start, E = end
function parse(picture) {
  const lines = picture.trim().split('\n').map((l) => l.trim());
  let start, end;
  const grid = lines.map((line, r) => [...line].map((ch, c) => {
    if (ch === 'S') start = { row: r, col: c };
    if (ch === 'E') end = { row: r, col: c };
    return { row: r, col: c, isWall: ch === '#', weight: ch === 'w' ? 5 : 1 };
  }));
  return { grid, start, end };
}

// A path is valid if it starts at S, ends at E, moves one step at a time, and avoids walls.
function validPath(path, start, end) {
  if (path.length === 0) return false;
  if (path[0].row !== start.row || path[0].col !== start.col) return false;
  const last = path[path.length - 1];
  if (last.row !== end.row || last.col !== end.col) return false;
  for (let i = 1; i < path.length; i++) {
    const d = Math.abs(path[i].row - path[i - 1].row) + Math.abs(path[i].col - path[i - 1].col);
    if (d !== 1 || path[i].isWall) return false;
  }
  return true;
}

console.log('Open grid');
let t = parse(`
S....
.....
....E`);
for (const [name, fn] of [['BFS', bfs], ['DFS', dfs], ["Dijkstra", dijkstra], ['A*', aStar]]) {
  check(name + ' finds a valid path', validPath(fn(t.grid, t.start, t.end).path, t.start, t.end));
}
for (const [name, fn] of [['BFS', bfs], ["Dijkstra", dijkstra], ['A*', aStar]]) {
  check(name + ' path is shortest (6 steps)', fn(t.grid, t.start, t.end).path.length - 1 === 6);
}

console.log('Walls');
t = parse(`
S.#..
..#..
..#.E
.....`);
check('BFS goes around the wall (8 steps)', bfs(t.grid, t.start, t.end).path.length - 1 === 8);

console.log('Weights');
t = parse(`
S.w.E
.....`);
const d = dijkstra(t.grid, t.start, t.end);
check("Dijkstra avoids the weight (cost 6, not 8)", pathCost(d.path) === 6);
check('A* matches Dijkstra cost', pathCost(aStar(t.grid, t.start, t.end).path) === 6);
check('BFS ignores weights and goes straight through (cost 8)', pathCost(bfs(t.grid, t.start, t.end).path) === 8);

console.log('Unreachable target');
t = parse(`
S.#..
..#.E
..#..`);
for (const [name, fn] of [['BFS', bfs], ['DFS', dfs], ["Dijkstra", dijkstra], ['A*', aStar]]) {
  check(name + ' returns an empty path', fn(t.grid, t.start, t.end).path.length === 0);
}

console.log('Start equals target');
t = parse(`S..`);
check('Path is just the start cell', aStar(t.grid, t.start, t.start).path.length === 1);

console.log('A* explores fewer cells than Dijkstra on an open grid');
const big = parse(Array.from({ length: 21 }, (_, r) =>
  Array.from({ length: 41 }, (_, c) => (r === 10 && c === 5 ? 'S' : r === 10 && c === 35 ? 'E' : '.')).join('')).join('\n'));
const aV = aStar(big.grid, big.start, big.end).visited.length;
const dV = dijkstra(big.grid, big.start, big.end).visited.length;
check(`A* explored ${aV} vs Dijkstra ${dV}`, aV < dV);

console.log('Min-heap');
const h = new MinHeap();
[5, 3, 8, 1, 9, 2].forEach((n) => h.push(n, n));
const out = [];
while (h.size) out.push(h.pop());
check('pops in sorted order', out.join() === '1,2,3,5,8,9');

console.log('Maze');
let allSolvable = true;
for (let i = 0; i < 50; i++) {
  const rows = 21, cols = 41, s = { row: 9, col: 9 }, e = { row: 9, col: 31 };
  const g = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => ({ row: r, col: c, isWall: false, weight: 1 })));
  for (const [r, c] of recursiveDivisionMaze(rows, cols, s, e)) g[r][c].isWall = true;
  if (bfs(g, s, e).path.length === 0) allSolvable = false;
}
check('50 random mazes are all solvable', allSolvable);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
