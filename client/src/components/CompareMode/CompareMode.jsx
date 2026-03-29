import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { bfs } from '../../algorithms/bfs';
import { dfs } from '../../algorithms/dfs';
import { astar } from '../../algorithms/astar';
import { dijkstra } from '../../algorithms/dijkstra';
import { greedy } from '../../algorithms/greedy';
import { bidirectional } from '../../algorithms/bidirectional';

const ALGO_MAP = { bfs, dfs, astar, dijkstra, greedy, bidirectional };
const ALGO_LABELS = {
  bfs:          'BFS',
  dfs:          'DFS',
  astar:        'A*',
  dijkstra:     'Dijkstra',
  greedy:       'Greedy',
  bidirectional:'BiDir BFS',
};

const EMPTY_RESULT = () => ({
  display: null,
  stats: { nodesVisited: 0, pathLength: 0, timeMs: 0 },
  done: false,
  found: false,
});

const MiniGrid = ({ grid, displayGrid, rows, cols, label, stats, algoKey }) => {
  const getColor = (r, c) => {
    const display = displayGrid?.[r]?.[c];
    if (display === 'path')    return '#fbbf24';
    if (display === 'visited') return '#4f46e5';
    const val = grid[r][c];
    if (val === 1) return '#020617';
    if (val === 2) return '#10b981';
    if (val === 3) return '#f43f5e';
    if (val === 4) return '#78350f'; // mud
    if (val === 5) return '#1e40af'; // water
    if (val === 6) return '#92400e'; // sand
    return '#1e293b';
  };

  const algoColors = {
    bfs: 'border-indigo-600/50', dfs: 'border-purple-600/50',
    astar: 'border-emerald-600/50', dijkstra: 'border-sky-600/50',
    greedy: 'border-amber-600/50', bidirectional: 'border-rose-600/50',
  };

  return (
    <div className={`flex flex-col items-center gap-2 p-3 rounded-xl bg-slate-800/60 border ${algoColors[algoKey] ?? 'border-slate-700/50'}`}>
      <span className="text-sm font-bold text-slate-200">{label}</span>
      <div className="inline-grid gap-px" style={{ gridTemplateColumns: `repeat(${cols}, 10px)` }}>
        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => (
            <div
              key={`${r}-${c}`}
              style={{ width: 10, height: 10, backgroundColor: getColor(r, c), borderRadius: 1 }}
            />
          ))
        )}
      </div>
      <div className="flex gap-3 text-[10px] text-slate-400 w-full justify-center">
        <span>Visited: <b className="text-indigo-300">{stats.nodesVisited}</b></span>
        <span>Path: <b className="text-amber-300">{stats.pathLength || '—'}</b></span>
        <span className="text-emerald-300">{stats.timeMs}ms</span>
      </div>
    </div>
  );
};

export default function CompareMode({ grid, start, end, rows, cols, onClose, speed }) {
  const [algo1, setAlgo1] = useState('bfs');
  const [algo2, setAlgo2] = useState('astar');
  const [results, setResults] = useState({ a: EMPTY_RESULT(), b: EMPTY_RESULT() });
  const [running, setRunning] = useState(false);
  const intervalRefs = useRef({});
  const speedMs = speed === 1 ? 80 : speed === 2 ? 30 : speed === 4 ? 2 : 8;

  const runOne = useCallback((slot, algoKey) => {
    const gen = ALGO_MAP[algoKey](grid, start, end, rows, cols);
    const display = Array.from({ length: rows }, () => Array(cols).fill(null));
    const startTime = performance.now();
    let nodesVisited = 0;

    intervalRefs.current[slot] = setInterval(() => {
      const { value, done } = gen.next();
      if (done || !value) {
        clearInterval(intervalRefs.current[slot]);
        return;
      }

      if (value.type === 'visit') {
        display[value.row][value.col] = 'visited';
        nodesVisited = value.step;
        setResults(prev => ({
          ...prev,
          [slot]: {
            ...prev[slot],
            display: display.map(r => [...r]),
            stats: { nodesVisited, pathLength: 0, timeMs: Math.round(performance.now() - startTime) },
          },
        }));
      } else if (value.type === 'done') {
        value.path.forEach(([r, c]) => { display[r][c] = 'path'; });
        setResults(prev => ({
          ...prev,
          [slot]: {
            display: display.map(r => [...r]),
            stats: { nodesVisited, pathLength: value.path.length, timeMs: Math.round(performance.now() - startTime) },
            done: true, found: true,
          },
        }));
        clearInterval(intervalRefs.current[slot]);
      } else if (value.type === 'no-path') {
        setResults(prev => ({
          ...prev,
          [slot]: {
            ...prev[slot],
            stats: { nodesVisited, pathLength: 0, timeMs: Math.round(performance.now() - startTime) },
            done: true, found: false,
          },
        }));
        clearInterval(intervalRefs.current[slot]);
      }
    }, speedMs);
  }, [grid, start, end, rows, cols, speedMs]);

  const startCompare = useCallback(() => {
    Object.values(intervalRefs.current).forEach(id => clearInterval(id));
    setResults({ a: EMPTY_RESULT(), b: EMPTY_RESULT() });
    setRunning(true);
    runOne('a', algo1);
    runOne('b', algo2);
  }, [algo1, algo2, runOne]);

  useEffect(() => () => Object.values(intervalRefs.current).forEach(id => clearInterval(id)), []);

  const algoKeys = Object.keys(ALGO_LABELS);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-3xl w-full shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">⚡ Compare Algorithms</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-all">
            <X size={18} />
          </button>
        </div>

        {/* Algorithm selector */}
        <div className="flex items-center gap-4 mb-5 p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
          <div className="flex flex-col gap-1.5 flex-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Algorithm A</span>
            <select
              value={algo1}
              onChange={e => setAlgo1(e.target.value)}
              disabled={running}
              className="bg-slate-800 border border-slate-600 text-slate-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              {algoKeys.map(k => (
                <option key={k} value={k}>{ALGO_LABELS[k]}</option>
              ))}
            </select>
          </div>

          <div className="text-slate-600 font-bold text-lg">vs</div>

          <div className="flex flex-col gap-1.5 flex-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Algorithm B</span>
            <select
              value={algo2}
              onChange={e => setAlgo2(e.target.value)}
              disabled={running}
              className="bg-slate-800 border border-slate-600 text-slate-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              {algoKeys.map(k => (
                <option key={k} value={k}>{ALGO_LABELS[k]}</option>
              ))}
            </select>
          </div>

          <button
            onClick={startCompare}
            className="px-5 py-2 rounded-xl font-bold text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-lg hover:shadow-xl hover:scale-105 transition-all text-sm mt-5"
          >
            ▶ Run
          </button>
        </div>

        {/* Grids side by side */}
        <div className="flex gap-4 justify-center">
          {[['a', algo1], ['b', algo2]].map(([slot, algoKey]) => (
            <div key={slot} className="flex-1">
              <MiniGrid
                grid={grid}
                displayGrid={results[slot].display}
                rows={rows}
                cols={cols}
                label={ALGO_LABELS[algoKey]}
                stats={results[slot].stats}
                algoKey={algoKey}
              />
            </div>
          ))}
        </div>

        {/* Comparison summary (after both done) */}
        {results.a.done && results.b.done && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 rounded-xl bg-slate-800/40 border border-slate-700/50"
          >
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              {[
                { label: 'Visited', a: results.a.stats.nodesVisited, b: results.b.stats.nodesVisited },
                { label: 'Path Len', a: results.a.stats.pathLength, b: results.b.stats.pathLength },
                { label: 'Time (ms)', a: results.a.stats.timeMs, b: results.b.stats.timeMs },
              ].map(({ label, a, b }) => {
                const aWins = a > 0 && (b === 0 || a < b);
                const bWins = b > 0 && (a === 0 || b < a);
                return (
                  <div key={label} className="flex flex-col gap-1">
                    <span className="text-[9px] uppercase tracking-widest text-slate-500">{label}</span>
                    <div className="flex gap-2 justify-center">
                      <span className={`font-mono font-bold ${aWins ? 'text-emerald-400' : 'text-slate-300'}`}>{a || '—'}</span>
                      <span className="text-slate-600">vs</span>
                      <span className={`font-mono font-bold ${bWins ? 'text-emerald-400' : 'text-slate-300'}`}>{b || '—'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
