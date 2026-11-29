# Pathfinding Visualizer

**An interactive web app that shows, step by step, how A\*, Dijkstra's algorithm, breadth-first search and depth-first search find their way through a maze.**

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![Tests](https://img.shields.io/badge/tests-19_passing-2ea44f)
![Status](https://img.shields.io/badge/status-live-38bdf8)

### ▶️ [Try the live demo](https://hwecn.github.io/pathfinding-visualizer/)

![Animated demo: a maze is generated, then A* finds the shortest path](images/demo.gif)
*A maze is generated, A\* explores it (blue), and the shortest path is traced in yellow.*

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Video Walkthrough](#video-walkthrough)
- [How It Works](#how-it-works)
- [Comparing the Algorithms](#comparing-the-algorithms)
- [How to Use](#how-to-use)
- [Development Process & Challenges](#development-process--challenges)
- [Reflections](#reflections)
- [Next Steps](#next-steps)

---

## Overview

Every time a GPS app finds you a route or a video game character walks around a wall, a **pathfinding algorithm** is doing the work. These algorithms are usually invisible, so I built a tool that makes them visible.

You draw walls on a grid (or generate a random maze), pick an algorithm, and watch it search, cell by cell, until it reaches the target. Then it traces the shortest route it found.

In short:
- **Draw** walls and "weights" (cells that cost more to cross, like mud or traffic).
- **Pick** one of four classic search algorithms.
- **Watch** the search spread across the grid in real time.
- **Compare** how many cells each algorithm had to explore to find its answer.

---

## Features
- **4 algorithms:** A\* Search, Dijkstra's algorithm, breadth-first search (BFS), depth-first search (DFS)
- **Maze generator** using recursive division
- **Walls and weights:** click and drag to draw them; weights cost 5 to cross instead of 1
- **Live stats:** cells explored, path length, path cost, compute time
- **Instant updates:** after a run, drag the start or target and the path redraws in real time
- **Adjustable speed** (fast, medium, slow)
- **Works on phones and tablets** (touch drawing supported)
- **19 automated tests** for the algorithms
- **No frameworks or libraries:** plain HTML, CSS and JavaScript

---

## Video Walkthrough

<!-- Replace with your YouTube link: [![Watch the demo](https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg)](https://www.youtube.com/watch?v=VIDEO_ID) -->
[VIDEO GOES HERE]

*A 1-minute walkthrough with narration: drawing walls, generating a maze, and comparing A\* with Dijkstra's algorithm.*

---

## How It Works

The grid is a **graph**: each cell is a point, connected to its neighbors above, below, left and right. Walls are cells you can't enter. Each algorithm explores that graph differently:

| Algorithm | How it searches | Shortest path? | Uses weights? |
|---|---|---|---|
| **Breadth-First Search** | Spreads out in rings using a **queue** (first in, first out) | ✅ Yes | ❌ No |
| **Depth-First Search** | Charges down one direction using a **stack** (last in, first out), then backtracks | ❌ No | ❌ No |
| **Dijkstra's Algorithm** | Always explores the cheapest unexplored cell next, using a **priority queue** | ✅ Yes | ✅ Yes |
| **A\* Search** | Like Dijkstra, but adds an estimate of the remaining distance (a **heuristic**), so it heads toward the target | ✅ Yes | ✅ Yes |

**Key design decisions:**
- **The algorithms are separate from the drawing code.** `algorithms.js` just returns two lists: the cells explored in order, and the final path. `app.js` animates them. That keeps the algorithms easy to read and easy to test without a browser.
- **A hand-built min-heap (priority queue).** JavaScript has no built-in priority queue, so I wrote one. It returns the cheapest cell in O(log n) time instead of scanning every cell.
- **Dijkstra and A\* share one engine.** The only difference is the priority: A\* adds the **Manhattan distance** (the number of up/down/left/right steps to the target). Because that estimate never overshoots the real cost, A\* still guarantees the shortest path.

![Dijkstra's algorithm routing around weights](images/weights-dijkstra.png)
*Dijkstra's algorithm takes a slightly longer route (26 steps) around the purple weights rather than paying 5 per weighted cell to go straight through.*

---

## Comparing the Algorithms

On an empty grid with the same start and target:

| | Cells explored | Path length |
|---|---|---|
| Dijkstra's algorithm | 728 | 26 |
| A\* Search | 27 | 26 |

Both found the same 26-step shortest path, but **A\* explored about 27 times fewer cells** because its heuristic pointed it straight at the target. Dijkstra's algorithm searches evenly in all directions because it has no idea where the target is.

![Dijkstra's algorithm exploring an open grid](images/dijkstra-open.png)
*Dijkstra's algorithm explores everything within 26 steps of the start before reaching the target.*

---

## How to Use

**Online:** open the **[live demo](https://hwecn.github.io/pathfinding-visualizer/)**.

1. **Draw walls:** click and drag on the grid. Click a wall to erase it.
2. **Add weights:** switch **Draw** to *Weights*, then drag.
3. **Move the start or target:** drag the green ▶ or red ◎.
4. **Generate a maze** (optional), choose an algorithm, and press **Visualize**.

**Run it locally:**
```bash
git clone https://github.com/hwecn/pathfinding-visualizer.git
cd pathfinding-visualizer
# Open index.html in any browser. No install or build step needed.
```

**Run the tests** (requires [Node.js](https://nodejs.org)):
```bash
node tests.js
```
The tests check that every algorithm finds a valid path, that BFS, Dijkstra's algorithm and A\* find the *shortest* one, that weights are respected, that walled-off targets return no path, and that 50 random mazes are all solvable.

---

## Development Process & Challenges

| Stage | Work |
|---|---|
| **1. Algorithms** | Wrote BFS, DFS, the min-heap, and the shared Dijkstra/A\* engine, with tests for each |
| **2. Grid & drawing** | Built the grid, mouse/touch drawing, and drag-and-drop start and target |
| **3. Animation** | Animated exploration and path tracing at adjustable speeds |
| **4. Mazes & polish** | Added recursive-division mazes, live stats, instant updates, and mobile layout |

**Challenges and decisions:**
- **Guaranteeing every maze is solvable.** Recursive division places walls on even rows and columns and leaves gaps on odd ones. If the grid had even dimensions, a wall could land on the border and seal off a section. **Solution:** the grid is always built with odd dimensions, and the start and target sit on odd coordinates. A test generates 50 random mazes and checks that every one is solvable.
- **Making weights actually matter.** My first weights demo didn't show anything: the weights covered the entire height of the grid, so the algorithm had no choice but to go through them. With a smaller patch, Dijkstra's algorithm correctly took a 26-cost detour instead of a 28-cost straight line.
- **Phones.** On a 390px-wide screen the grid overflowed off the side. **Fix:** smaller cells on narrow screens and a lower minimum column count, plus `touch-action: none` so dragging on a touchscreen draws instead of scrolling.
- **Thin dark lines across the grid.** Rows sometimes rendered with a sliver of the dark page background showing between them. **Fix:** giving the grid container the same color as the cell borders hides the gap.
- **Speed.** BFS uses a moving "head" index instead of `array.shift()`, which re-indexes the whole array every time and gets slow on large queues.

<!-- ✏️ Add one challenge in your own words, e.g. something that confused you while reading or modifying the code. -->

---

## Reflections

The most interesting tradeoff was **A\* versus Dijkstra's algorithm**. A\* is dramatically faster when you know where the target is, but it depends on a good heuristic. If the estimate ever overshot the real cost, A\* could return a path that isn't the shortest. Manhattan distance works here because you can only move in four directions and every step costs at least 1.

I also learned the value of keeping logic and display separate. Because `algorithms.js` doesn't touch the page, I could test it with Node.js in milliseconds instead of clicking around in a browser every time I changed something.

---

## Next Steps
- Diagonal movement (with Euclidean distance as the heuristic)
- Side-by-side mode that runs two algorithms at once on the same grid
- More maze types (randomized depth-first search, Prim's algorithm)

Thanks for reading! Feedback and ideas are welcome. Open an issue or reach me at **YOUR-EMAIL@example.com** or on [LinkedIn](https://www.linkedin.com/in/YOUR-LINKEDIN).
