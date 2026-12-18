# Pathfinding Visualizer

An interactive web app that shows how **BFS** and **DFS** search for a path through a grid, one step at a time. Draw walls, move the start and end points, pick an algorithm and watch it explore.

Built with plain **HTML, CSS and JavaScript**. No frameworks, no libraries, no build step.

<!-- Add a screenshot or GIF here once you have one:
![Pathfinding Visualizer demo](screenshot.png)
-->

## Features

- **Two algorithms:** Breadth-First Search (BFS) and Depth-First Search (DFS)
- **Draw your own maze:** click or drag to add or erase walls
- **Movable start and end points:** place them anywhere on the grid
- **Random walls:** generate a random obstacle layout in one click
- **Speed control:** slow it down to follow every step, or speed it up
- **Live stats:** number of visited cells and final path length
- **Works on desktop and mobile:** mouse and touch drawing are both supported
- **Built-in explanation:** a short description of the selected algorithm appears below the grid

## How to Run

No installation needed.

1. Download or clone this repository:
   ```bash
   git clone https://github.com/<mradulgupta4154>/PRJ-1.git
   ```
2. Keep all three files in the same folder.
3. Open `P-1.html` in any modern browser (Chrome, Edge, Firefox, Safari).

## How to Use

1. Choose a tool: **Wall**, **Erase**, **Move Start** or **Move End**.
2. Click or drag on the grid to draw.
3. Pick **BFS** or **DFS** from the dropdown.
4. Press **Start** and watch the search.
5. Use **Clear path** to remove the search result but keep your walls, or **Reset board** to start fresh.

### Color guide

| Color  | Meaning                        |
|--------|--------------------------------|
| Green  | Start cell                     |
| Red    | End cell                       |
| Black  | Wall                           |
| Blue   | Cell visited by the algorithm  |
| Yellow | Final path from start to end   |

## The Algorithms

| Algorithm | Data structure | Finds shortest path? | Time complexity |
|-----------|----------------|----------------------|-----------------|
| **BFS**   | Queue          | Yes (every step costs the same) | O(V + E) |
| **DFS**   | Stack          | No                   | O(V + E) |

- **BFS** explores level by level, spreading out like a ripple in water, so the first time it reaches the end it has found the shortest route.
- **DFS** dives as deep as possible along one route before backing up, so it can find a path quickly but often a long, winding one.

Here V is the number of cells and E is the number of connections between neighboring cells.

## How It Works

The key idea is to keep the **logic** and the **animation** separate:

1. The algorithm runs instantly and **records** the order in which cells were visited, plus the final path (`search()` in the script).
2. A separate function **replays** that record on screen, a few milliseconds per step (`runSearch()`).

This keeps the algorithm code clean and makes it easy to add new algorithms without touching the drawing code.

## Project Structure

```
PRJ-1/
├── P-1.html   # Page structure and controls
├── P-1.css    # Styling and animations
├── P-1.JS     # Grid, drawing tools, algorithms and animation
└── README.md
```

> **Note:** the filenames are case-sensitive on some systems (including GitHub). The `<link>` and `<script>` tags in `P-1.html` must match `P-1.css` and `P-1.JS` exactly.

## Tech Stack

- HTML5
- CSS3 (Grid layout, CSS variables, animations)
- Vanilla JavaScript (ES6+)

## Ideas for Future Improvement

- [ ] Dijkstra's algorithm and A* with weighted cells
- [ ] Maze generation (recursive division)
- [ ] Diagonal movement option
- [ ] Side-by-side comparison of two algorithms
- [ ] Sorting algorithm visualizer

## What I Learned

- How queues and stacks change the way a graph is explored
- Representing a grid as a graph with neighbors
- Separating algorithm logic from rendering
- Animating step-by-step results with `async`/`await` and timers
- Handling mouse and touch input with pointer events

## License

This project is open source and free to use for learning.
