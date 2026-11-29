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

## Algorithm Comparison

Same start and goal on an empty grid:

Dijkstra's algorithm explored 728 cells and produced a path of length 26.\
A\* Search explored 27 cells and produced a path of length 26.

Both algorithms found the optimal (shortest) path of length 26. However, A\* used approximately 27 fewer cell explorations than Dijkstra's algorithm. This is due to the use of a heuristic in A\*, which allows it to head directly towards the goal. Dijkstra's algorithm explores outwardly from the start in all directions since it does not know the location of the goal.

Dijkstra's algorithm explores up to 26 steps from the start before arriving at the goal.

Both found the same 26-step shortest path, but **A\* explored about 27 times fewer cells** because its heuristic pointed it straight at the target. Dijkstra's algorithm searches evenly in all directions because it has no idea where the target is.

![Dijkstra's algorithm exploring an open grid](dijkstra-open.png)
*Dijkstra's algorithm explores everything within 26 steps of the start before reaching the target.*

---

## How to Use

**Online:** Use the **[live demo](https://hwecn.github.io/pathfinding-visualizer/)**.

1. Click and drag to draw walls on the grid. To delete a wall, simply click the wall.
2. To add weights, change the Draw mode to Weights and then click and drag.
3. Drag the green ▶ to change the start position or the red ◎ to change the goal position.
4. (Optional) Generate a maze, select an algorithm and click Visualize.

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

Development and Difficulties

1. Algorithms - Implemented DFS, BFS, Dijkstra/A\* and a min-heap as well as tests for all of them
2. Grid and drawing - Implemented the grid, touch/mouse drawing, and drag and drop of start and end points
3. Animation - Implemented animation of searches and path finding at various speeds
4. Mazes and finishing - Implemented recursive division mazes, live info, instant updates and mobile interface

Difficulties and choices made:

- All mazes must be solvable. In recursive division mazes, even row and column walls are placed and odd row and column gaps are left. If the grid size is even then a wall can be placed on the edge and a region can become isolated. To prevent this a odd sized grid is always used. The start and end are always placed on odd positions. A test creates 50 random mazes and verifies that all of them are solvable.
- Weights doing something. In my first implementation of weights, they filled the entire height of the grid and so the path finding algorithms had to travel through them. In the smaller update Dijkstra made use of the weights and took a path that cost 26 rather than 28 along a direct route.
- Mobile devices. If the window size was 390px then the grid would spill off the edge of the screen. To address this smaller cell sizes on smaller screens were used. Additionally there was a minimum number of columns and `touch-action: none` was used so touching on a mobile device would draw rather than scroll.
- Thin dark lines through grid. Occasionally there would be a thin amount of the dark background appearing between grid lines. This was fixed by setting the color of the grid container to match the color of the grid cells.
- Speed. For BFS implementation rather than using array.shift() which requires re-indexing of the array each time, a head index is used which is more efficient for larger arrays.

---

Let me know what you think. I would particularly appreciate input from other Vietnamese speakers and language learners. You can email me at **huynguyen1738@gmail.com** or on [LinkedIn](https://www.linkedin.com/in/huy-nguyen-bb9632255).

