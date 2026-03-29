export function* bidirectional(grid, start, end, rows, cols) {
  if (start[0] === end[0] && start[1] === end[1]) {
    yield { type: 'done', path: [start], totalVisited: 1 };
    return;
  }

  const fParent = new Map(); // key → parent [r,c] | null (for start)
  const bParent = new Map(); // key → parent [r,c] | null (for end)
  const startKey = `${start[0]},${start[1]}`;
  const endKey = `${end[0]},${end[1]}`;

  fParent.set(startKey, null);
  bParent.set(endKey, null);

  let fQueue = [start];
  let bQueue = [end];
  let step = 0;

  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const inBounds = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols;

  while (fQueue.length > 0 && bQueue.length > 0) {
    // --- Forward BFS level ---
    const nextF = [];
    for (const [row, col] of fQueue) {
      step++;
      yield {
        type: 'visit', row, col, step, pseudocodeLine: 3,
        distance: Math.abs(row - start[0]) + Math.abs(col - start[1]),
      };

      for (const [dr, dc] of dirs) {
        const nr = row + dr;
        const nc = col + dc;
        const nKey = `${nr},${nc}`;
        if (!inBounds(nr, nc) || grid[nr][nc] === 1 || fParent.has(nKey)) continue;

        fParent.set(nKey, [row, col]);

        if (bParent.has(nKey)) {
          const path = buildPath(fParent, bParent, nKey);
          yield { type: 'done', path, totalVisited: step };
          return;
        }
        nextF.push([nr, nc]);
      }
    }
    fQueue = nextF;

    // --- Backward BFS level ---
    const nextB = [];
    for (const [row, col] of bQueue) {
      step++;
      yield {
        type: 'visit', row, col, step, pseudocodeLine: 7,
        distance: Math.abs(row - end[0]) + Math.abs(col - end[1]),
      };

      for (const [dr, dc] of dirs) {
        const nr = row + dr;
        const nc = col + dc;
        const nKey = `${nr},${nc}`;
        if (!inBounds(nr, nc) || grid[nr][nc] === 1 || bParent.has(nKey)) continue;

        bParent.set(nKey, [row, col]);

        if (fParent.has(nKey)) {
          const path = buildPath(fParent, bParent, nKey);
          yield { type: 'done', path, totalVisited: step };
          return;
        }
        nextB.push([nr, nc]);
      }
    }
    bQueue = nextB;
  }

  yield { type: 'no-path', totalVisited: step };
}

function buildPath(fParent, bParent, meetKey) {
  // Forward path: meetKey → ... → start (reversed to start→...→meetKey)
  const fwdPath = [];
  let key = meetKey;
  while (key !== null && key !== undefined) {
    const [r, c] = key.split(',').map(Number);
    fwdPath.unshift([r, c]);
    const par = fParent.get(key);
    key = par != null ? `${par[0]},${par[1]}` : null;
  }

  // Backward path: first step from meetKey toward end, then → end
  const bwdPath = [];
  const firstBwd = bParent.get(meetKey);
  key = firstBwd != null ? `${firstBwd[0]},${firstBwd[1]}` : null;
  while (key !== null && key !== undefined) {
    const [r, c] = key.split(',').map(Number);
    bwdPath.push([r, c]);
    const par = bParent.get(key);
    key = par != null ? `${par[0]},${par[1]}` : null;
  }

  return [...fwdPath, ...bwdPath];
}

export const bidirectionalPseudocode = [
  'BiDir-BFS(graph, start, goal):',
  '  frontierF ← {start}, frontierB ← {goal}',
  '  while frontiers non-empty:',
  '    for node in frontierF:',
  '      visit node (forward)',
  '      if node in backwardVisited:',
  '        return merged path',
  '    for node in frontierB:',
  '      visit node (backward)',
  '      if node in forwardVisited:',
  '        return merged path',
];
