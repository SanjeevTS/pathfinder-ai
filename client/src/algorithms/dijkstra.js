function getTerrainWeight(grid, r, c) {
  const v = grid[r][c];
  if (v === 4) return 3; // mud
  if (v === 5) return 5; // water
  if (v === 6) return 2; // sand
  return 1;
}

export function* dijkstra(grid, start, end, rows, cols) {
  const dist = new Map();
  const parent = new Map();
  const visited = new Set();
  const startKey = `${start[0]},${start[1]}`;
  dist.set(startKey, 0);

  const pq = [{ pos: start, d: 0 }];
  let step = 0;

  const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  while (pq.length > 0) {
    pq.sort((a, b) => a.d - b.d);
    const { pos, d } = pq.shift();
    const [row, col] = pos;
    const key = `${row},${col}`;

    if (visited.has(key)) continue;
    visited.add(key);
    step++;

    yield { type: 'visit', row, col, step, pseudocodeLine: 4, distance: d };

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

      const w = getTerrainWeight(grid, nr, nc);
      const nd = d + w;

      if (!dist.has(nKey) || nd < dist.get(nKey)) {
        dist.set(nKey, nd);
        parent.set(nKey, [row, col]);
        pq.push({ pos: [nr, nc], d: nd });
        yield { type: 'evaluate', row: nr, col: nc, step, pseudocodeLine: 7, distance: nd };
      }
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

export const dijkstraPseudocode = [
  'Dijkstra(graph, start, goal):',
  '  dist[start] ← 0, dist[all] ← ∞',
  '  priority queue ← {(0, start)}',
  '  while queue not empty:',
  '    node ← extractMin(queue)',
  '    if node == goal: return path',
  '    for each neighbor of node:',
  '      newDist ← dist[node] + weight',
  '      if newDist < dist[neighbor]:',
  '        dist[neighbor] ← newDist',
  '        enqueue neighbor',
];
