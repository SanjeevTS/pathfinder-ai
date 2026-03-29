function manhattan(a, b) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}

export function* greedy(grid, start, end, rows, cols) {
  const visited = new Set();
  const parent = new Map();
  const startKey = `${start[0]},${start[1]}`;
  visited.add(startKey);

  const pq = [{ pos: start, h: manhattan(start, end) }];
  let step = 0;

  const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  while (pq.length > 0) {
    pq.sort((a, b) => a.h - b.h);
    const { pos } = pq.shift();
    const [row, col] = pos;
    step++;

    yield { type: 'visit', row, col, step, pseudocodeLine: 3, distance: manhattan([row, col], end) };

    if (row === end[0] && col === end[1]) {
      const path = reconstructPath(parent, start, end);
      yield { type: 'done', path, totalVisited: step };
      return;
    }

    for (const [dr, dc] of directions) {
      const nr = row + dr;
      const nc = col + dc;
      const nKey = `${nr},${nc}`;

      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || visited.has(nKey) || grid[nr][nc] === 1) continue;

      visited.add(nKey);
      parent.set(nKey, [row, col]);
      const h = manhattan([nr, nc], end);
      pq.push({ pos: [nr, nc], h });
      yield { type: 'evaluate', row: nr, col: nc, step, pseudocodeLine: 7, distance: h };
    }
  }

  yield { type: 'no-path', totalVisited: step };
}

function reconstructPath(parent, start, end) {
  const path = [];
  let current = end;
  while (current[0] !== start[0] || current[1] !== start[1]) {
    path.unshift(current);
    const key = `${current[0]},${current[1]}`;
    current = parent.get(key);
    if (!current) return [];
  }
  path.unshift(start);
  return path;
}

export const greedyPseudocode = [
  'Greedy-BFS(graph, start, goal):',
  '  open ← {start}, visited ← {}',
  '  while open not empty:',
  '    node ← min(open, h(node,goal))',
  '    if node == goal: return path',
  '    visited.add(node)',
  '    for each neighbor of node:',
  '      if neighbor not in visited:',
  '        open.add(neighbor)',
];
