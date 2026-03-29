import { useState, useRef, useCallback } from 'react';
import { bfs } from '../algorithms/bfs';
import { dfs } from '../algorithms/dfs';
import { astar } from '../algorithms/astar';
import { dijkstra } from '../algorithms/dijkstra';
import { greedy } from '../algorithms/greedy';
import { bidirectional } from '../algorithms/bidirectional';

const ALGO_MAP = { bfs, dfs, astar, dijkstra, greedy, bidirectional };

// Speed level → { interval ms, stepsPerTick, pathDelay ms }
const SPEED_CONFIG = {
  1: { ms: 80,  steps: 1, pathDelay: 60  },
  2: { ms: 30,  steps: 1, pathDelay: 30  },
  3: { ms: 8,   steps: 3, pathDelay: 15  },
  4: { ms: 2,   steps: 8, pathDelay: 5   },
};

export function usePathfinding(grid, start, end, rows, cols) {
  const [displayGrid, setDisplayGrid]     = useState(null);
  const [isRunning, setIsRunning]         = useState(false);
  const [stats, setStats]                 = useState({ nodesVisited: 0, pathLength: 0, timeMs: 0 });
  const [steps, setSteps]                 = useState([]);
  const [activeLine, setActiveLine]       = useState(null);

  // Step-mode state
  const [allSteps, setAllSteps]           = useState([]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isStepReady, setIsStepReady]     = useState(false);

  const intervalRef = useRef(null);
  const stepIdRef   = useRef(0);

  // ─── clearVisualization ──────────────────────────────────────────────────
  const clearVisualization = useCallback(() => {
    setDisplayGrid(null);
    setStats({ nodesVisited: 0, pathLength: 0, timeMs: 0 });
    setSteps([]);
    setActiveLine(null);
    setAllSteps([]);
    setCurrentStepIdx(0);
    setIsStepReady(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // ─── auto-play run ────────────────────────────────────────────────────────
  const run = useCallback((algorithm, speed) => {
    if (!start || !end) return null;

    clearVisualization();
    setIsRunning(true);

    const gen = ALGO_MAP[algorithm](grid, start, end, rows, cols);
    const display = Array.from({ length: rows }, () => Array(cols).fill(null));
    const startTime = performance.now();
    const cfg = SPEED_CONFIG[speed] ?? SPEED_CONFIG[2];
    let nodesVisited = 0;

    return new Promise((resolve) => {
      intervalRef.current = setInterval(() => {
        for (let i = 0; i < cfg.steps; i++) {
          const { value, done } = gen.next();

          if (done || !value) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            setIsRunning(false);
            resolve({ nodesVisited, pathLength: 0, timeMs: Math.round(performance.now() - startTime), found: false });
            return;
          }

          if (value.type === 'visit') {
            display[value.row][value.col] = 'visited';
            nodesVisited = value.step;
            stepIdRef.current++;
            const elapsed = Math.round(performance.now() - startTime);

            setDisplayGrid(display.map(r => [...r]));
            setStats({ nodesVisited, pathLength: 0, timeMs: elapsed });
            setActiveLine(value.pseudocodeLine);
            setSteps(prev => [...prev.slice(-5), {
              id: stepIdRef.current,
              step: value.step,
              row: value.row,
              col: value.col,
              distance: value.distance,
            }]);
          } else if (value.type === 'done') {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            const elapsed = Math.round(performance.now() - startTime);

            let pathIdx = 0;
            const pathInterval = setInterval(() => {
              if (pathIdx >= value.path.length) {
                clearInterval(pathInterval);
                setIsRunning(false);
                resolve({
                  nodesVisited,
                  pathLength: value.path.length,
                  timeMs: elapsed,
                  found: true,
                });
                return;
              }
              const [r, c] = value.path[pathIdx];
              display[r][c] = 'path';
              setDisplayGrid(display.map(row => [...row]));
              setStats(s => ({ ...s, pathLength: pathIdx + 1, timeMs: elapsed }));
              pathIdx++;
            }, cfg.pathDelay);
            return;
          } else if (value.type === 'no-path') {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            const elapsed = Math.round(performance.now() - startTime);
            setStats({ nodesVisited, pathLength: 0, timeMs: elapsed });
            setIsRunning(false);
            resolve({ nodesVisited, pathLength: 0, timeMs: elapsed, found: false });
            return;
          }
        }
      }, cfg.ms);
    });
  }, [grid, start, end, rows, cols, clearVisualization]);

  // ─── Step mode ────────────────────────────────────────────────────────────
  const prepareStepMode = useCallback((algorithm) => {
    clearVisualization();

    // Run generator synchronously to collect all steps
    const gen = ALGO_MAP[algorithm](grid, start, end, rows, cols);
    const collected = [];
    let result = gen.next();
    while (!result.done) {
      if (result.value) collected.push(result.value);
      result = gen.next();
    }

    setAllSteps(collected);
    setCurrentStepIdx(0);
    setIsStepReady(true);
    setDisplayGrid(Array.from({ length: rows }, () => Array(cols).fill(null)));
  }, [grid, start, end, rows, cols, clearVisualization]);

  const stepForward = useCallback(() => {
    setCurrentStepIdx(prev => {
      if (prev >= allSteps.length) return prev;
      const s = allSteps[prev];

      setDisplayGrid(d => {
        const next = d ? d.map(r => [...r]) : Array.from({ length: rows }, () => Array(cols).fill(null));
        if (s.type === 'visit') next[s.row][s.col] = 'visited';
        if (s.type === 'done') s.path.forEach(([r, c]) => { next[r][c] = 'path'; });
        return next;
      });
      setActiveLine(s.pseudocodeLine ?? null);

      if (s.type === 'visit') {
        setStats(st => ({ ...st, nodesVisited: s.step }));
        stepIdRef.current++;
        setSteps(log => [...log.slice(-5), {
          id: stepIdRef.current,
          step: s.step,
          row: s.row,
          col: s.col,
          distance: s.distance,
        }]);
      }
      return prev + 1;
    });
  }, [allSteps, rows, cols]);

  const stepBackward = useCallback(() => {
    setCurrentStepIdx(prev => {
      const target = prev - 1;
      if (target < 0) return prev;

      // Rebuild display from scratch up to target index
      const d = Array.from({ length: rows }, () => Array(cols).fill(null));
      let nodes = 0;
      let lastLine = null;
      const logEntries = [];

      for (let i = 0; i < target; i++) {
        const s = allSteps[i];
        if (s.type === 'visit') {
          d[s.row][s.col] = 'visited';
          nodes = s.step;
          lastLine = s.pseudocodeLine;
          logEntries.push({ id: i, step: s.step, row: s.row, col: s.col, distance: s.distance });
        } else if (s.type === 'done') {
          s.path.forEach(([r, c]) => { d[r][c] = 'path'; });
        }
      }

      setDisplayGrid(d);
      setStats(st => ({ ...st, nodesVisited: nodes }));
      setActiveLine(lastLine);
      setSteps(logEntries.slice(-5));
      return target;
    });
  }, [allSteps, rows, cols]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  return {
    displayGrid,
    isRunning,
    stats,
    steps,
    activeLine,
    run,
    stop,
    clearVisualization,
    // step mode
    prepareStepMode,
    stepForward,
    stepBackward,
    isStepReady,
    currentStepIdx,
    totalStepCount: allSteps.length,
  };
}
