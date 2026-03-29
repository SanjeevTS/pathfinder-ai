import { memo } from 'react';
import { motion } from 'framer-motion';

const CELL_COLORS = {
  empty: 'bg-[#1e293b]',
  wall: 'bg-[#0f172a]',
  start: 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)] z-10',
  end: 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.5)] z-10',
  visited: 'bg-indigo-600',
  path: 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.6)] z-10',
};

const Cell = memo(function Cell({ type, row, col, onMouseDown, onMouseEnter, onMouseUp }) {
  const colorClass = CELL_COLORS[type] || CELL_COLORS.empty;

  const isWall = type === 'wall';
  const isVisited = type === 'visited';
  const isPath = type === 'path';

  let animationClass = '';
  if (isPath) animationClass = 'cell-path';

  const variants = {
    wall: { scale: [0, 1.1, 1], transition: { duration: 0.2 } },
    visited: { scale: [0, 1.2, 1], transition: { duration: 0.3 } },
    path: { scale: [0.5, 1.1, 1], transition: { duration: 0.3 } },
    default: { scale: 1 },
  };

  const animKey = isWall ? 'wall' : isVisited ? 'visited' : isPath ? 'path' : 'default';

  return (
    <motion.div
      className={`grid-cell ${colorClass} ${animationClass} border border-slate-800/50`}
      variants={variants}
      animate={animKey}
      initial={false}
      onMouseDown={() => onMouseDown(row, col)}
      onMouseEnter={() => onMouseEnter(row, col)}
      onMouseUp={onMouseUp}
      data-row={row}
      data-col={col}
    />
  );
});

export default Cell;
