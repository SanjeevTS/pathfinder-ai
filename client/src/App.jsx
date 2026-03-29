import { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import confetti from 'canvas-confetti';
import axios from 'axios';
import { Compass, PanelRight } from 'lucide-react';

import Grid from './components/Grid/Grid';
import Controls from './components/Controls/Controls';
import Panel from './components/Panel/Panel';
import ToolPalette from './components/ToolPalette';
import FloatingControls from './components/FloatingControls';
import CompareMode from './components/CompareMode/CompareMode';
import HelpModal from './components/HelpModal';
import { usePathfinding } from './hooks/usePathfinding';
import { generateMaze, MAZE_TYPES } from './algorithms/mazeGenerator';

const ROWS = 15;
const COLS = 20;

function createEmptyGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

export default function App() {
  const [grid, setGrid]               = useState(createEmptyGrid);
  const [start, setStart]             = useState([2, 2]);
  const [end, setEnd]                 = useState([ROWS - 3, COLS - 3]);
  const [algorithm, setAlgorithm]     = useState('bfs');
  const [speed, setSpeed]             = useState(2);
  const [placingMode, setPlacingMode] = useState(null);
  const [isDrawing, setIsDrawing]     = useState(false);
  const [drawMode, setDrawMode]       = useState(null);
  const [savedMazes, setSavedMazes]   = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [showHelp, setShowHelp]       = useState(false);
  const [mazeType, setMazeType]       = useState('recursive');
  const [runHistory, setRunHistory]   = useState([]);
  const [panelOpen, setPanelOpen]     = useState(true);

  const gridRef = useRef(null); // exposes camera control API

  // ─── Merge start/end positions ────────────────────────────────────────────
  const gridWithNodes = useCallback(() => {
    const g = grid.map(r => [...r]);
    if (start) g[start[0]][start[1]] = 2;
    if (end)   g[end[0]][end[1]]     = 3;
    return g;
  }, [grid, start, end]);

  const fullGrid = gridWithNodes();

  const {
    displayGrid, isRunning, stats, steps, activeLine,
    run, clearVisualization,
    prepareStepMode, stepForward, stepBackward,
    isStepReady, currentStepIdx, totalStepCount,
  } = usePathfinding(fullGrid, start, end, ROWS, COLS);

  // ─── Workflow step ────────────────────────────────────────────────────────
  const workflowStep = (() => {
    if (isRunning) return 4;
    if (stats.nodesVisited > 0) return 5;
    if (grid.some(row => row.some(c => c !== 0))) return 3;
    if (start && end) return 2;
    return 1;
  })();

  // ─── Init ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    axios.get('/api/maze/list').then(r => setSavedMazes(r.data)).catch(() => {});
    const hash = window.location.hash.slice(1);
    if (hash) {
      try {
        const s = JSON.parse(atob(hash));
        if (s.grid)  setGrid(s.grid);
        if (s.start) setStart(s.start);
        if (s.end)   setEnd(s.end);
        toast.success('Maze loaded from share link!', { icon: '🔗' });
      } catch { /* ignore */ }
    }
  }, []);

  // ─── Keyboard shortcuts ───────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)) return;
      switch (e.code) {
        case 'Space':   e.preventDefault(); handleRun(); break;
        case 'KeyR':    handleReset(); break;
        case 'KeyM':    handleGenerateMaze(); break;
        case 'KeyH':    setShowHelp(v => !v); break;
        case 'KeyC':    setShowCompare(v => !v); break;
        case 'Digit1':  setAlgorithm('bfs'); break;
        case 'Digit2':  setAlgorithm('dfs'); break;
        case 'Digit3':  setAlgorithm('astar'); break;
        case 'Digit4':  setAlgorithm('dijkstra'); break;
        case 'Digit5':  setAlgorithm('greedy'); break;
        case 'Digit6':  setAlgorithm('bidirectional'); break;
        default: break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algorithm, start, end, isRunning, speed]);

  // ─── Cell interaction ─────────────────────────────────────────────────────
  const handleMouseDown = useCallback((row, col) => {
    if (isRunning) return;
    if (placingMode === 'start') {
      setStart([row, col]);
      setGrid(prev => { const g = prev.map(r => [...r]); g[row][col] = 0; return g; });
      return;
    }
    if (placingMode === 'end') {
      setEnd([row, col]);
      setGrid(prev => { const g = prev.map(r => [...r]); g[row][col] = 0; return g; });
      return;
    }
    if ((start && row === start[0] && col === start[1]) || (end && row === end[0] && col === end[1])) return;

    const cur = grid[row][col];
    const active = drawMode || (cur !== 0 ? 'erase' : 'wall');
    if (!drawMode) setDrawMode(active);
    setIsDrawing(true);
    setGrid(prev => { const g = prev.map(r => [...r]); g[row][col] = modeToVal(active); return g; });
  }, [isRunning, placingMode, grid, start, end, drawMode]);

  const handleMouseEnter = useCallback((row, col) => {
    if (!isDrawing || isRunning || !drawMode) return;
    if ((start && row === start[0] && col === start[1]) || (end && row === end[0] && col === end[1])) return;
    setGrid(prev => { const g = prev.map(r => [...r]); g[row][col] = modeToVal(drawMode); return g; });
  }, [isDrawing, isRunning, drawMode, start, end]);

  const handleMouseUp = useCallback(() => setIsDrawing(false), []);

  // ─── Actions ──────────────────────────────────────────────────────────────
  const handleRun = useCallback(async () => {
    if (isRunning) return;
    if (!start || !end) { toast.error('Place both Start and End nodes!'); return; }
    clearVisualization();
    const result = await run(algorithm, speed);
    if (result?.found) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.7 } });
      toast.success(`Path found! Length: ${result.pathLength}`, { icon: '🎉' });
      setRunHistory(prev => [...prev.slice(-4), {
        algorithm, nodesVisited: result.nodesVisited,
        pathLength: result.pathLength, timeMs: result.timeMs, found: true,
      }]);
      axios.post('/api/stats/record', { algorithm, nodesVisited: result.nodesVisited,
        pathLength: result.pathLength, timeMs: result.timeMs }).catch(() => {});
    } else if (result) {
      toast.error('No path found!', { icon: '😢' });
      setRunHistory(prev => [...prev.slice(-4), {
        algorithm, nodesVisited: result.nodesVisited,
        pathLength: 0, timeMs: result.timeMs, found: false,
      }]);
    }
  }, [algorithm, speed, start, end, run, clearVisualization, isRunning]);

  const handleReset = useCallback(() => {
    if (isRunning) return;
    clearVisualization();
    setGrid(createEmptyGrid());
    setStart([2, 2]);
    setEnd([ROWS - 3, COLS - 3]);
  }, [clearVisualization, isRunning]);

  const handleClearPath  = useCallback(() => { if (!isRunning) clearVisualization(); }, [clearVisualization, isRunning]);

  const handleGenerateMaze = useCallback((type) => {
    if (isRunning) return;
    clearVisualization();
    const fn = MAZE_TYPES.find(m => m.key === (type || mazeType))?.fn ?? generateMaze;
    const maze = fn(ROWS, COLS);
    maze[start[0]][start[1]] = 0;
    maze[end[0]][end[1]]     = 0;
    setGrid(maze);
    toast.success(`${MAZE_TYPES.find(m => m.key === (type || mazeType))?.label ?? 'Maze'} generated!`, { icon: '🏗️' });
  }, [clearVisualization, start, end, isRunning, mazeType]);

  const handlePrepareSteps = useCallback(() => {
    if (isRunning || !start || !end) return;
    prepareStepMode(algorithm);
    toast.success('Step mode ready — use ◀ ▶', { icon: '🔍' });
  }, [isRunning, start, end, algorithm, prepareStepMode]);

  const handleSaveMaze = useCallback(async () => {
    if (isRunning) return;
    const name = prompt('Maze name:');
    if (!name) return;
    try {
      await axios.post('/api/maze/save', { name, grid, start, end });
      setSavedMazes((await axios.get('/api/maze/list')).data);
      toast.success(`"${name}" saved!`, { icon: '💾' });
    } catch { toast.error('Save failed'); }
  }, [grid, start, end, isRunning]);

  const handleLoadMaze = useCallback(async (id) => {
    if (isRunning) return;
    try {
      const res = await axios.get(`/api/maze/${id}`);
      clearVisualization();
      setGrid(res.data.grid);
      if (res.data.start) setStart(res.data.start);
      if (res.data.end)   setEnd(res.data.end);
      toast.success('Maze loaded!', { icon: '📂' });
    } catch { toast.error('Load failed'); }
  }, [clearVisualization, isRunning]);

  // ─── Export ───────────────────────────────────────────────────────────────
  const handleExportScreenshot = useCallback(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) { toast.error('No canvas found'); return; }
    try {
      const a = document.createElement('a');
      a.download = 'pathfinder.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    } catch { toast.error('Screenshot failed'); }
  }, []);

  const handleExportCSV = useCallback(() => {
    if (!runHistory.length) { toast.error('Run an algorithm first'); return; }
    const csv = 'Algorithm,Visited,PathLength,TimeMs,Found\n'
      + runHistory.map(r => `${r.algorithm},${r.nodesVisited},${r.pathLength},${r.timeMs},${r.found}`).join('\n');
    const a = document.createElement('a');
    a.download = 'pathfinder-stats.csv';
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.click();
    URL.revokeObjectURL(a.href);
  }, [runHistory]);

  const handleExportShareLink = useCallback(() => {
    try {
      const url = `${window.location.href.split('#')[0]}#${btoa(JSON.stringify({ grid, start, end }))}`;
      navigator.clipboard.writeText(url);
      toast.success('Share link copied!', { icon: '🔗' });
    } catch { toast.error('Copy failed'); }
  }, [grid, start, end]);

  // ─── Status text ──────────────────────────────────────────────────────────
  const algoLabel = { bfs:'BFS', dfs:'DFS', astar:'A*', dijkstra:'Dijkstra', greedy:'Greedy', bidirectional:'BiDir BFS' };
  const statusText = isStepReady
    ? `Step ${currentStepIdx}/${totalStepCount}`
    : placingMode ? `Place ${placingMode} node`
    : drawMode ? `Draw: ${drawMode}`
    : isRunning ? 'Visualizing…'
    : 'Ready';

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#0a0a1a] text-slate-300">
      <Toaster position="top-right" toastOptions={{ className: 'toast-custom' }} />

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <header className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-white/5 bg-[#0A0A1A]">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)]">
            <Compass size={22} className="text-white" />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center">
            Pathfinder<span className="text-indigo-400">AI</span>
          </h1>
          <div className="hidden md:block h-6 w-px bg-white/10 mx-2" />
          <p className="hidden md:block text-sm text-slate-500">
            Interactive Algorithm Visualization
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCompare(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-violet-400 border border-[#2d2d44] hover:bg-[#1a1a2e] transition-all"
          >
            ⚡ Compare
          </button>
          <div className="hidden md:flex items-center px-2 py-1.5 rounded-lg border border-[#2d2d44]/40">
            <span className="text-[11px] font-mono text-slate-500">21CSC206T</span>
          </div>
        </div>
      </header>

      {/* ── TOOLBAR ────────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 bg-[#0A0A1A]">
        <Controls
          algorithm={algorithm}           setAlgorithm={setAlgorithm}
          onRun={handleRun}               onReset={handleReset}
          onClearPath={handleClearPath}   onGenerateMaze={handleGenerateMaze}
          mazeType={mazeType}             setMazeType={setMazeType}
          speed={speed}                   setSpeed={setSpeed}
          isRunning={isRunning}
          onPrepareSteps={handlePrepareSteps}
          onStepForward={stepForward}     onStepBackward={stepBackward}
          isStepReady={isStepReady}
          currentStepIdx={currentStepIdx} totalStepCount={totalStepCount}
          onExportScreenshot={handleExportScreenshot}
          onExportCSV={handleExportCSV}   onExportShareLink={handleExportShareLink}
          onHelp={() => setShowHelp(true)}
          onSaveMaze={handleSaveMaze}     onLoadMaze={handleLoadMaze}
          savedMazes={savedMazes}
        />
      </div>

      {/* ── BODY ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex min-h-0 overflow-hidden">

        {/* Left: narrow tool palette */}
        <ToolPalette
          drawMode={drawMode}         setDrawMode={setDrawMode}
          placingMode={placingMode}   setPlacingMode={setPlacingMode}
          isRunning={isRunning}
          workflowStep={workflowStep}
        />

        {/* Center: grid (hero) */}
        <div className="flex-1 relative overflow-hidden bg-[#0a0a1a]">
          {/* ambient glow */}
          <div className="absolute inset-0 bg-indigo-950/10 pointer-events-none" />

          <Grid
            ref={gridRef}
            grid={fullGrid}
            displayGrid={displayGrid}
            onCellMouseDown={handleMouseDown}
            onCellMouseEnter={handleMouseEnter}
            onCellMouseUp={handleMouseUp}
            rows={ROWS}
            cols={COLS}
          />

          {/* Floating camera controls */}
          <FloatingControls gridRef={gridRef} />
        </div>

        {/* Right: collapsible side panel */}
        <div
          className="flex-shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out border-l border-[#2d2d44]/40"
          style={{ width: panelOpen ? 300 : 0 }}
        >
          <div className="w-[300px] h-full">
            <Panel
              algorithm={algorithm}
              stats={stats}
              steps={steps}
              activeLine={activeLine}
              runHistory={runHistory}
            />
          </div>
        </div>
      </div>

      {/* ── STATUS BAR ─────────────────────────────────────────────────────── */}
      <footer className="flex-shrink-0 h-7 flex items-center justify-between px-4 border-t border-[#2d2d44]/30 bg-[#0a0a1a] text-[10px] font-mono">
        <div className="flex items-center gap-2 text-slate-600">
          <div className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-amber-500 animate-pulse' : isStepReady ? 'bg-sky-500' : 'bg-[#2d2d44]'}`} />
          <span className="text-slate-400 font-semibold">{algoLabel[algorithm]}</span>
          <span className="text-[#2d2d44]">·</span>
          <span>{statusText}</span>
        </div>
        <div className="hidden md:flex items-center gap-3 text-[#2d2d44]">
          {[['Space','run'],['R','reset'],['M','maze'],['H','help'],['1–6','algo']].map(([k,v]) => (
            <span key={k} className="flex items-center gap-1">
              <kbd className="px-1 py-px rounded bg-[#12121e] border border-[#2d2d44]/60 text-slate-600">{k}</kbd>
              <span>{v}</span>
            </span>
          ))}
        </div>
      </footer>

      {/* ── MODALS ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showCompare && (
          <CompareMode
            grid={fullGrid} start={start} end={end}
            rows={ROWS} cols={COLS}
            onClose={() => setShowCompare(false)}
            speed={speed}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      </AnimatePresence>
    </div>
  );
}

function modeToVal(mode) {
  if (mode === 'erase') return 0;
  if (mode === 'mud')   return 4;
  if (mode === 'water') return 5;
  if (mode === 'sand')  return 6;
  return 1; // wall
}
