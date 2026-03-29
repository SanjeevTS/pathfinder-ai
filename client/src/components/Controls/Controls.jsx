import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Play, X, RotateCcw,
  Layers, ChevronDown
} from 'lucide-react';
import { MAZE_TYPES } from '../../algorithms/mazeGenerator';

const ALGO_META = [
  { key: 'bfs',          label: 'BFS' },
  { key: 'dfs',          label: 'DFS' },
  { key: 'astar',        label: 'A★' },
  { key: 'dijkstra',     label: 'Dijkstra' },
  { key: 'greedy',       label: 'Greedy' },
  { key: 'bidirectional',label: 'BiDir' },
];

const SPEED_OPTS = [
  { value: 1, label: 'Slow',  sub: '80ms' },
  { value: 2, label: 'Med',   sub: '30ms' },
  { value: 3, label: 'Fast',  sub: '8ms'  },
  { value: 4, label: 'Turbo', sub: '2ms'  },
];

const dropdownCls = 'absolute top-full left-0 mt-2 min-w-[190px] bg-[#12121e] border border-[#2d2d44] rounded-xl overflow-hidden shadow-2xl z-50';
const dropItemCls = 'w-full text-left px-4 py-2.5 text-xs text-slate-300 hover:bg-[#1a1a2e] hover:text-white transition-colors';

export default function Controls({
  algorithm, setAlgorithm,
  onRun, onReset, onClearPath, onGenerateMaze,
  mazeType, setMazeType,
  speed, setSpeed,
  isRunning,
  onPrepareSteps, onStepForward, onStepBackward,
  isStepReady, currentStepIdx, totalStepCount,
  onExportScreenshot, onExportCSV, onExportShareLink,
  onHelp,
}) {
  const [showMaze, setShowMaze] = useState(false);
  const mazeRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (mazeRef.current && !mazeRef.current.contains(e.target)) setShowMaze(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const curSpeed = SPEED_OPTS.find(s => s.value === speed) ?? SPEED_OPTS[1];

  return (
    <div className="w-full flex items-center gap-4 py-2 px-4 border-b border-[#2d2d44]/40 overflow-x-auto bg-[#0A0A1A]">

      {/* ── Algorithm Text Selector ─────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {ALGO_META.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setAlgorithm(key)}
            disabled={isRunning}
            className={`text-[13px] font-semibold transition-all ${
              algorithm === key
                ? 'px-2.5 py-1 rounded-full border border-indigo-400/50 bg-indigo-500/10 text-indigo-100 shadow-[0_0_10px_rgba(99,102,241,0.1)]'
                : 'text-slate-400 hover:text-white'
            } disabled:opacity-40`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="h-5 w-px bg-[#2d2d44]/50 flex-shrink-0" />

      {/* ── Action Pills ────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={onRun}
          disabled={isRunning || isStepReady}
          className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white text-[13px] font-bold transition-all disabled:opacity-40"
        >
          <Play fill="currentColor" size={13} /> Run
        </button>

        <button
          onClick={onPrepareSteps}
          disabled={isRunning || isStepReady}
          className="px-3.5 py-1 rounded-full text-[13px] font-semibold text-sky-400 border border-sky-500/30 hover:bg-sky-500/10 transition-all disabled:opacity-40"
        >
          Step
        </button>

        <button
          onClick={onClearPath}
          disabled={isRunning}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-medium text-slate-300 border border-slate-500/30 hover:bg-slate-500/10 transition-all disabled:opacity-40"
        >
          <X size={13} /> Clear
        </button>

        <button
          onClick={onReset}
          disabled={isRunning}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-medium text-rose-400 border border-rose-500/30 hover:bg-rose-500/10 transition-all disabled:opacity-40"
        >
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <div className="h-5 w-px bg-[#2d2d44]/50 flex-shrink-0" />

      {/* ── Maze Dropdown ───────────────────────────────────────────────── */}
      <div className="relative flex-shrink-0" ref={mazeRef}>
        <button
          onClick={() => setShowMaze(v => !v)}
          disabled={isRunning}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-medium border transition-all disabled:opacity-40 ${
            showMaze
              ? 'text-amber-300 border-amber-500/50 bg-amber-500/10'
              : 'text-amber-500 border-amber-500/30 hover:bg-amber-500/10'
          }`}
        >
          <Layers size={13} />
          Maze
          <ChevronDown size={13} className="opacity-50" />
        </button>
        {showMaze && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={dropdownCls}
          >
            <div className="px-4 pt-2.5 pb-1 text-[9px] font-bold uppercase tracking-widest text-slate-500">
              Maze Algorithm
            </div>
            {MAZE_TYPES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => { setMazeType(key); onGenerateMaze(key); setShowMaze(false); }}
                className={`${dropItemCls} flex items-center justify-between ${mazeType === key ? 'text-amber-400 bg-amber-950/20' : ''}`}
              >
                {label}
                {mazeType === key && <span className="text-amber-500 text-[11px]">✓</span>}
              </button>
            ))}
          </motion.div>
        )}
      </div>

      <div className="h-5 w-px bg-[#2d2d44]/50 flex-shrink-0" />

      {/* ── Speed Slider ────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <input
          type="range" min="1" max="4" value={speed}
          onChange={e => setSpeed(Number(e.target.value))}
          disabled={isRunning}
          className="w-20 cursor-pointer disabled:opacity-40 accent-indigo-500 bg-slate-800 h-1.5 rounded-lg appearance-none"
        />
        <div className="flex flex-col items-start leading-tight w-10">
          <span className="text-[13px] font-bold text-indigo-300">{curSpeed.label}</span>
          <span className="text-[10px] text-slate-500 bg-slate-800/50 px-1 rounded">{curSpeed.sub}</span>
        </div>
      </div>
      
    </div>
  );
}
