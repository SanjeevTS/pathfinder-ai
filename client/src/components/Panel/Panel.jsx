import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Pseudocode from './Pseudocode';
import StepLog from './StepLog';
import { bfsPseudocode } from '../../algorithms/bfs';
import { dfsPseudocode } from '../../algorithms/dfs';
import { astarPseudocode } from '../../algorithms/astar';
import { dijkstraPseudocode } from '../../algorithms/dijkstra';
import { greedyPseudocode } from '../../algorithms/greedy';
import { bidirectionalPseudocode } from '../../algorithms/bidirectional';

const ALGO_INFO = {
  bfs:          { label: 'Breadth-First Search',    pseudo: bfsPseudocode,          color: '#818cf8', traits: ['Optimal','Complete','Unweighted'],        desc: 'Explores level-by-level. Guarantees shortest path on unweighted grids.' },
  dfs:          { label: 'Depth-First Search',       pseudo: dfsPseudocode,          color: '#a78bfa', traits: ['Not Optimal','Incomplete','Unweighted'],    desc: 'Explores deep before backtracking. Fast but may find a longer path.' },
  astar:        { label: 'A* Search',                pseudo: astarPseudocode,        color: '#34d399', traits: ['Optimal','Complete','Heuristic','Weighted'], desc: 'Best-of-both: uses heuristic to guide search. Respects terrain weights.' },
  dijkstra:     { label: "Dijkstra's Algorithm",     pseudo: dijkstraPseudocode,     color: '#38bdf8', traits: ['Optimal','Complete','Weighted'],             desc: 'Shortest weighted path. Slow on large grids but always correct.' },
  greedy:       { label: 'Greedy Best-First',        pseudo: greedyPseudocode,       color: '#fbbf24', traits: ['Not Optimal','Incomplete','Heuristic'],      desc: 'Rushes toward the goal. Fast but may not find shortest path.' },
  bidirectional:{ label: 'Bidirectional BFS',        pseudo: bidirectionalPseudocode,color: '#fb7185', traits: ['Optimal','Complete','Bidirectional'],         desc: 'Searches from both ends simultaneously. Cuts explored nodes in half.' },
};

// ─── Stats tab ────────────────────────────────────────────────────────────────
function StatsTab({ stats, runHistory, algorithm }) {
  const algoShort = { bfs:'BFS', dfs:'DFS', astar:'A*', dijkstra:'Dijk', greedy:'Grdy', bidirectional:'BiDir' };
  const maxV = Math.max(...(runHistory ?? []).map(r => r.nodesVisited), 1);
  const maxP = Math.max(...(runHistory ?? []).map(r => r.pathLength),   1);
  const maxT = Math.max(...(runHistory ?? []).map(r => r.timeMs),       1);

  return (
    <div className="flex flex-col gap-5">
      {/* Current stats */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { val: stats.nodesVisited, label: 'Visited',  color: 'text-indigo-400',  bar: 'bg-indigo-500' },
          { val: stats.pathLength,   label: 'Path Len', color: 'text-emerald-400', bar: 'bg-emerald-500' },
          { val: stats.timeMs,       label: 'Time ms',  color: 'text-amber-400',   bar: 'bg-amber-500' },
        ].map(({ val, label, color, bar }) => (
          <div key={label} className="flex flex-col items-center py-3 px-2 rounded-xl bg-[#12121e] border border-[#2d2d44]/60">
            <span className={`text-2xl font-black font-mono tabular-nums ${color}`}>{val ?? 0}</span>
            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-600 mt-1">{label}</span>
          </div>
        ))}
      </div>

      {/* Run history chart */}
      {runHistory && runHistory.length > 0 && (
        <div>
          <p className="text-[9px] font-bold uppercase tracking-widest text-slate-600 mb-2">Run History</p>
          <div className="flex gap-1.5 items-end h-16">
            {runHistory.map((run, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                <div className="flex gap-px items-end w-full justify-center" style={{ height: 52 }}>
                  <div title={`Visited: ${run.nodesVisited}`}
                    style={{ height: `${(run.nodesVisited / maxV) * 100}%` }}
                    className="flex-1 bg-indigo-500/70 rounded-t-sm min-h-[2px]" />
                  <div title={`Path: ${run.pathLength}`}
                    style={{ height: `${(run.pathLength / maxP) * 100}%` }}
                    className="flex-1 bg-emerald-500/70 rounded-t-sm min-h-[2px]" />
                  <div title={`Time: ${run.timeMs}ms`}
                    style={{ height: `${(run.timeMs / maxT) * 100}%` }}
                    className="flex-1 bg-amber-500/70 rounded-t-sm min-h-[2px]" />
                </div>
                <span className={`text-[8px] font-mono truncate w-full text-center ${run.found ? 'text-slate-500' : 'text-rose-600'}`}>
                  {algoShort[run.algorithm] ?? run.algorithm}
                </span>
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-2">
            {[['bg-indigo-500','Visited'],['bg-emerald-500','Path'],['bg-amber-500','Time']].map(([c,l]) => (
              <span key={l} className="flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${c}`} /><span className="text-[8px] text-slate-600">{l}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Code tab ─────────────────────────────────────────────────────────────────
function CodeTab({ pseudocode, activeLine, steps }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-600 mb-2">Pseudocode</p>
        <Pseudocode lines={pseudocode} activeLine={activeLine} />
      </div>
      <div>
        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-600 mb-2">Step Log</p>
        <StepLog steps={steps} />
      </div>
    </div>
  );
}

// ─── Guide tab ────────────────────────────────────────────────────────────────
function GuideTab({ info }) {
  const [legendOpen, setLegendOpen] = useState(false);

  const LEGEND = [
    { label: 'Start',        cls: 'bg-emerald-500' },
    { label: 'End',          cls: 'bg-rose-500' },
    { label: 'Wall',         cls: 'bg-slate-100' },
    { label: 'Visited',      cls: 'bg-indigo-600' },
    { label: 'Path',         cls: 'bg-amber-400' },
    { label: 'Mud (×3)',     cls: 'bg-amber-900 border border-amber-700/50' },
    { label: 'Water (×5)',   cls: 'bg-blue-800 border border-blue-700/50' },
    { label: 'Sand (×2)',    cls: 'bg-yellow-700 border border-yellow-600/50' },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Algorithm description */}
      <div>
        <h2 className="text-sm font-bold mb-1" style={{ color: info.color }}>{info.label}</h2>
        <p className="text-xs text-slate-400 leading-relaxed mb-2">{info.desc}</p>
        <div className="flex flex-wrap gap-1">
          {info.traits.map(t => (
            <span key={t} className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[#1a1a2e] border border-[#2d2d44] text-slate-400">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Collapsible legend */}
      <div className="border border-[#2d2d44]/60 rounded-xl overflow-hidden">
        <button
          onClick={() => setLegendOpen(v => !v)}
          className="w-full flex items-center justify-between px-3 py-2 text-[9px] font-bold uppercase tracking-widest text-slate-500 hover:text-slate-300 hover:bg-[#1a1a2e] transition-colors"
        >
          Legend <span className="text-[11px]">{legendOpen ? '▲' : '▼'}</span>
        </button>
        <AnimatePresence>
          {legendOpen && (
            <motion.div
              initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-3 pb-3 grid grid-cols-2 gap-1.5">
                {LEGEND.map(({ label, cls }) => (
                  <div key={label} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-sm flex-shrink-0 ${cls}`} />
                    <span className="text-[10px] text-slate-400">{label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Main Panel ───────────────────────────────────────────────────────────────
const TABS = [
  { key: 'stats', label: 'Stats' },
  { key: 'code',  label: 'Code'  },
  { key: 'guide', label: 'Guide' },
];

export default function Panel({ algorithm, stats, steps, activeLine, runHistory }) {
  const [tab, setTab] = useState('stats');
  const info = ALGO_INFO[algorithm] ?? ALGO_INFO.bfs;

  return (
    <div className="h-full flex flex-col bg-[#0e0e1c]">
      {/* Tab bar */}
      <div className="flex border-b border-[#2d2d44]/40 flex-shrink-0">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-widest transition-colors relative ${
              tab === key ? 'text-indigo-400' : 'text-slate-600 hover:text-slate-400'
            }`}
          >
            {label}
            {tab === key && (
              <motion.div
                layoutId="tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-px bg-indigo-500"
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {tab === 'stats' && <StatsTab stats={stats} runHistory={runHistory} algorithm={algorithm} />}
            {tab === 'code'  && <CodeTab pseudocode={info.pseudo} activeLine={activeLine} steps={steps} />}
            {tab === 'guide' && <GuideTab info={info} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
