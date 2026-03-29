// ─── Recursive Backtracker (DFS carving) ─────────────────────────────────────
export function generateMaze(rows, cols) {
  return recursiveBacktracker(rows, cols);
}

export function recursiveBacktracker(rows, cols) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(1));

  function carve(r, c) {
    grid[r][c] = 0;
    const directions = shuffle([[0, 2], [2, 0], [0, -2], [-2, 0]]);
    for (const [dr, dc] of directions) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1) {
        grid[r + dr / 2][c + dc / 2] = 0;
        carve(nr, nc);
      }
    }
  }

  carve(0, 0);
  grid[0][0] = 0;
  grid[rows - 1][cols - 1] = 0;

  // Open extra random paths for variety
  for (let i = 0; i < Math.floor(rows * cols * 0.05); i++) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    grid[r][c] = 0;
  }
  return grid;
}

// ─── Randomized Prim's Algorithm ──────────────────────────────────────────────
export function primsMaze(rows, cols) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(1));
  const inMaze = Array.from({ length: rows }, () => Array(cols).fill(false));

  grid[0][0] = 0;
  inMaze[0][0] = true;

  // Each entry: [target_r, target_c, source_r, source_c]
  const walls = [];
  const addWalls = (r, c) => {
    for (const [dr, dc] of [[0, 2], [2, 0], [0, -2], [-2, 0]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !inMaze[nr][nc]) {
        walls.push([nr, nc, r, c]);
      }
    }
  };

  addWalls(0, 0);

  while (walls.length > 0) {
    const idx = Math.floor(Math.random() * walls.length);
    const [nr, nc, fr, fc] = walls.splice(idx, 1)[0];

    if (!inMaze[nr][nc]) {
      // Carve wall between (fr,fc) and (nr,nc)
      grid[(nr + fr) / 2][(nc + fc) / 2] = 0;
      grid[nr][nc] = 0;
      inMaze[nr][nc] = true;
      addWalls(nr, nc);
    }
  }

  grid[rows - 1][cols - 1] = 0;
  return grid;
}

// ─── Kruskal's Algorithm ──────────────────────────────────────────────────────
export function kruskalMaze(rows, cols) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(1));

  // Maze cells at even positions
  const parent = {};
  for (let r = 0; r < rows; r += 2) {
    for (let c = 0; c < cols; c += 2) {
      grid[r][c] = 0;
      parent[`${r},${c}`] = `${r},${c}`;
    }
  }

  const find = (k) => {
    if (parent[k] !== k) parent[k] = find(parent[k]);
    return parent[k];
  };
  const union = (k1, k2) => { parent[find(k1)] = find(k2); };

  // Collect all edges between adjacent maze cells
  const edges = [];
  for (let r = 0; r < rows; r += 2) {
    for (let c = 0; c < cols; c += 2) {
      if (c + 2 < cols) edges.push([[r, c], [r, c + 2]]);
      if (r + 2 < rows) edges.push([[r, c], [r + 2, c]]);
    }
  }
  shuffle(edges);

  for (const [[r1, c1], [r2, c2]] of edges) {
    const k1 = `${r1},${c1}`;
    const k2 = `${r2},${c2}`;
    if (find(k1) !== find(k2)) {
      union(k1, k2);
      grid[(r1 + r2) / 2][(c1 + c2) / 2] = 0;
    }
  }

  grid[rows - 1][cols - 1] = 0;
  return grid;
}

// ─── Binary Tree ──────────────────────────────────────────────────────────────
export function binaryTreeMaze(rows, cols) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(1));

  for (let r = 0; r < rows; r += 2) {
    for (let c = 0; c < cols; c += 2) {
      grid[r][c] = 0;

      const canNorth = r - 2 >= 0;
      const canEast = c + 2 < cols;

      if (canNorth && canEast) {
        if (Math.random() < 0.5) {
          grid[r - 1][c] = 0;
        } else {
          grid[r][c + 1] = 0;
        }
      } else if (canNorth) {
        grid[r - 1][c] = 0;
      } else if (canEast) {
        grid[r][c + 1] = 0;
      }
    }
  }

  grid[rows - 1][cols - 1] = 0;
  return grid;
}

// ─── Shared utilities ─────────────────────────────────────────────────────────
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export const MAZE_TYPES = [
  { key: 'recursive', label: 'Recursive Backtracker', fn: recursiveBacktracker },
  { key: 'prims',     label: "Prim's Algorithm",      fn: primsMaze },
  { key: 'kruskal',   label: "Kruskal's Algorithm",   fn: kruskalMaze },
  { key: 'binary',    label: 'Binary Tree',            fn: binaryTreeMaze },
];
