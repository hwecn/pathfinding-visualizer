# Pathfinding Visualizer

**An interactive web app that shows, step by step, how A\*, Dijkstra's algorithm, breadth-first search and depth-first search find their way through a maze.**

[Try the live demo](https://hwecn.github.io/pathfinding-visualizer/)

![Animated demo: a maze is generated, then A* finds the shortest path](demo.gif)
*A maze is generated, A\* explores it (blue), and the shortest path is traced in yellow.*

---

## Overview

When your GPS calculates a path or a character moves around a wall in a video game, behind the scenes a pathfinding algorithm is at work. Pathfinding algorithms are often hidden from view. I created a visualization of these algorithms.

I allow the user to create walls (or a random maze) on a grid. Once the user selects an algorithm, the algorithm will search the maze cell by cell until the destination is reached. Afterwards the algorithm will return the shortest path to the destination.

Here is a brief overview:

- Create walls and weights (cells with a higher cost to traverse such as traffic or mud)
- Select one of four search algorithms
- Watch the search as it unfolds across the grid in real time
- Compare the number of cells traversed by each algorithm to reach a solution
---

## Features
- 4 search algorithms available: breadth-first search (BFS), depth-first search (DFS), Dijkstra's algorithm, and A\* Search
- Recursive division maze generation
- Walls and weights can be created by clicking and dragging. Weights have a cost of 5 rather than 1 to cross.
- Real time information displayed including number of cells searched, cost of solution, length of solution, and amount of time required to reach solution
- Start/end points can be dragged after a search and the solution will update in real time
- Search speed can be set to slow, medium, or fast
- Can be used on tablets and phones since walls and weights can be created by touch
- 19 automated tests are implemented for each search algorithm
- No external libraries or frameworks used. Pure HTML/CSS/JavaScript

---

## Video Walkthrough

<!-- Replace with your YouTube link: [![Watch the demo](https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg)](https://www.youtube.com/watch?v=VIDEO_ID) -->
[VIDEO GOES HERE]

*A 1-minute walkthrough with narration: drawing walls, generating a maze, and comparing A\* with Dijkstra's algorithm.*

---

## How It Works
The maze is a graph. Every cell is a node, linked to the cells on either side (up, down, left and right). A wall is a cell that cannot be traversed. The various pathfinding algorithms all work on this graph in different ways:

Search AlgorithmHow the algorithm worksDoes it find the shortest path?Does it use weights? Breadth First Search Moves out from the start in circular layers using a queue (first in, first out)✅ Yes❌ No Depth First Search Moves in one direction then backtracks using a stack (last in, first out)❌ No❌ No Dijkstra's Algorithm Always searches for the cheapest unvisited cell next using a priority queue ✅ Yes✅ Yes A\* Search Similar to Dijkstra but also has an estimate of the remaining distance (called a heuristic) so moves towards the goal ✅ Yes✅ Yes

Main implementation concerns:

- The actual pathfinding algorithms are decoupled from the drawing code. The algorithms in algorithms.js return two arrays: an array of visited cells in the order they were visited and an array of the path. The drawing code in app.js animates these results. This makes the algorithms much more readable and testable (without a browser).
- I implemented a hand-coded min-heap (priority queue). JavaScript does not include a priority queue so I wrote my own. This implementation allows the most expensive cell to be pulled from the priority queue in O(log n) time instead of O(n) by having to examine every cell.
- Both Dijkstra's and A\* use the same underlying algorithm. The difference is in the priority. For A\* I use the Manhattan distance to the goal (the number of left/right/up/down steps required to reach the goal). This is an acceptable estimate for use in A\* because it will never over-estimate the actual distance. This still produces the shortest path.

Dijkstra's algorithm does a longer route around the purple weighted cells instead of incurring a cost of 5 for each weighted cell to traverse directly through the weighted cell. This route has 26 steps.
---

## Comparing the Algorithms

On an empty grid with the same start and target:

| | Cells explored | Path length |
|---|---|---|
| Dijkstra's algorithm | 728 | 26 |
| A\* Search | 27 | 26 |

Both found the same 26-step shortest path, but **A\* explored about 27 times fewer cells** because its heuristic pointed it straight at the target. Dijkstra's algorithm searches evenly in all directions because it has no idea where the target is.

![Dijkstra's algorithm exploring an open grid](dijkstra-open.png)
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

---

Let me know what you think. I would particularly appreciate input from other Vietnamese speakers and language learners. You can email me at **huynguyen1738@gmail.com** or on [LinkedIn](https://www.linkedin.com/in/huy-nguyen-bb9632255).

