function getTerrainWeight(grid, r, c) {
  const v = grid[r][c];
  if (v === 4) return 3; // mud
  if (v === 5) return 5; // water
  if (v === 6) return 2; // sand
  return 1;
}

function manhattan([r1, c1], [r2, c2]) {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}

function reconstructPath(parent, start, end) {
  const path = [];
  let cur = `${end[0]},${end[1]}`;
  const startKey = `${start[0]},${start[1]}`;
  while (cur && cur !== startKey) {
    const [r, c] = cur.split(',').map(Number);
    path.unshift([r, c]);
    cur = parent.get(cur);
  }
  return path;
}

export function* astar(grid, start, end, rows, cols) {
  const openSet = [];
  const closedSet = new Set();
  const gScore = new Map();
  const fScore = new Map();
  const parent = new Map();
  let step = 0;

  const startKey = `${start[0]},${start[1]}`;
  gScore.set(startKey, 0);
  fScore.set(startKey, manhattan(start, end));
  openSet.push({ pos: start, f: fScore.get(startKey) });

  const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const current = openSet.shift();
    const [row, col] = current.pos;
    const currentKey = `${row},${col}`;

    if (closedSet.has(currentKey)) continue;
    closedSet.add(currentKey);
    step++;

    yield {
      type: 'visit',
      row,
      col,
      step,
      pseudocodeLine: 4,
      distance: gScore.get(currentKey),
      fScore: fScore.get(currentKey),
    };

    if (row === end[0] && col === end[1]) {
      const path = reconstructPath(parent, start, end);
      yield { type: 'done', path, totalVisited: step };
      return;
    }

    for (const [dr, dc] of directions) {
      const nr = row + dr;
      const nc = col + dc;
      const nKey = `${nr},${nc}`;

      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || closedSet.has(nKey) || grid[nr][nc] === 1) {
        continue;
      }

      const tentativeG = gScore.get(currentKey) + getTerrainWeight(grid, nr, nc);
      if (!gScore.has(nKey) || tentativeG < gScore.get(nKey)) {
        parent.set(nKey, [row, col]);
        gScore.set(nKey, tentativeG);
        const f = tentativeG + manhattan([nr, nc], end);
        fScore.set(nKey, f);
        openSet.push({ pos: [nr, nc], f });

        yield {
          type: 'evaluate',
          row: nr,
          col: nc,
          step,
          pseudocodeLine: 7,
          distance: tentativeG,
          fScore: f,
        };
      }
    }
  }

  yield { type: 'no-path', totalVisited: step };
}

export const astarPseudocode = [
  'function A*(start, end):',
  '  openSet = [start]',
  '  gScore[start] = 0',
  '  fScore[start] = heuristic(start, end)',
  '  while openSet not empty:',
  '    current = node with lowest fScore',
  '    if current == end: return path',
  '    for each neighbor of current:',
  '      tentativeG = gScore[current] + weight(neighbor)',
  '      if tentativeG < gScore[neighbor]:',
  '        update gScore, fScore, parent',
  '  return no path',
];
