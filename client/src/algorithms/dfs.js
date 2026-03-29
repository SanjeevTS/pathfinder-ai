export function* dfs(grid, start, end, rows, cols) {
  const visited = new Set();
  const parent = new Map();
  const stack = [start];
  let step = 0;

  const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  while (stack.length > 0) {
    const [row, col] = stack.pop();
    const key = `${row},${col}`;

    if (visited.has(key)) continue;
    visited.add(key);
    step++;

    yield {
      type: 'visit',
      row,
      col,
      step,
      pseudocodeLine: 3,
      distance: Math.abs(row - start[0]) + Math.abs(col - start[1]),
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

      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited.has(nKey) && grid[nr][nc] !== 1) {
        parent.set(nKey, [row, col]);
        stack.push([nr, nc]);

        yield { type: 'push', row: nr, col: nc, step, pseudocodeLine: 6 };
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

export const dfsPseudocode = [
  'DFS(graph, start, goal):',
  '  stack ← [start]',
  '  visited ← {}',
  '  while stack is not empty:',
  '    node ← stack.pop()',
  '    if node in visited: continue',
  '    visited.add(node)',
  '    if node == goal: return path',
  '    for each neighbor of node:',
  '      stack.push(neighbor)',
];
