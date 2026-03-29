export function* bfs(grid, start, end, rows, cols) {
  const visited = new Set();
  const parent = new Map();
  const queue = [start];
  visited.add(`${start[0]},${start[1]}`);
  let step = 0;

  const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  while (queue.length > 0) {
    const [row, col] = queue.shift();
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
      const key = `${nr},${nc}`;

      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited.has(key) && grid[nr][nc] !== 1) {
        visited.add(key);
        parent.set(key, [row, col]);
        queue.push([nr, nc]);

        yield { type: 'enqueue', row: nr, col: nc, step, pseudocodeLine: 6 };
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

export const bfsPseudocode = [
  'BFS(graph, start, goal):',
  '  queue ← [start]',
  '  visited ← {start}',
  '  while queue is not empty:',
  '    node ← queue.dequeue()',
  '    if node == goal: return path',
  '    for each neighbor of node:',
  '      if neighbor not in visited:',
  '        visited.add(neighbor)',
  '        queue.enqueue(neighbor)',
];
