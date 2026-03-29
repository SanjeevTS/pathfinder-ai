const { v4: uuidv4 } = require('uuid');

const mazes = new Map();
const runs = [];

function saveMaze(name, grid) {
  const id = uuidv4();
  const maze = { id, name, grid, createdAt: new Date().toISOString() };
  mazes.set(id, maze);
  return maze;
}

function getMaze(id) {
  return mazes.get(id) || null;
}

function listMazes() {
  return Array.from(mazes.values()).map(({ id, name, createdAt }) => ({ id, name, createdAt }));
}

function recordRun(algorithm, nodesVisited, pathLength, timeMs) {
  runs.push({ algorithm, nodesVisited, pathLength, timeMs, timestamp: new Date().toISOString() });
}

function getStats() {
  if (runs.length === 0) {
    return { totalRuns: 0, mostUsedAlgorithm: null, averagePathLength: 0 };
  }
  const algoCounts = {};
  let totalPath = 0;
  runs.forEach(r => {
    algoCounts[r.algorithm] = (algoCounts[r.algorithm] || 0) + 1;
    totalPath += r.pathLength;
  });
  const mostUsedAlgorithm = Object.entries(algoCounts).sort((a, b) => b[1] - a[1])[0][0];
  return {
    totalRuns: runs.length,
    mostUsedAlgorithm,
    averagePathLength: Math.round((totalPath / runs.length) * 100) / 100,
  };
}

module.exports = { saveMaze, getMaze, listMazes, recordRun, getStats };
