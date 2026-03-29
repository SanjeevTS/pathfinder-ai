import { motion } from 'framer-motion';
import { X } from 'lucide-react';

const shortcuts = [
  { key: 'Space',    desc: 'Run / Visualize algorithm' },
  { key: 'R',        desc: 'Reset grid & stats' },
  { key: 'M',        desc: 'Generate maze (current type)' },
  { key: 'H',        desc: 'Toggle this help panel' },
  { key: 'C',        desc: 'Open compare mode' },
  { key: '1',        desc: 'Select BFS' },
  { key: '2',        desc: 'Select DFS' },
  { key: '3',        desc: 'Select A*' },
  { key: '4',        desc: 'Select Dijkstra' },
  { key: '5',        desc: 'Select Greedy BFS' },
  { key: '6',        desc: 'Select Bidirectional BFS' },
];

const tips = [
  { icon: '🖱️', text: 'Left-click & drag to draw walls on the 3D grid.' },
  { icon: '🔄', text: 'Right-click drag to rotate the 3D camera view.' },
  { icon: '🏔️', text: 'Use terrain tools (Mud/Water/Sand) to place weighted tiles — Dijkstra & A* will route around expensive terrain.' },
  { icon: '🔍', text: 'Step Mode lets you advance the algorithm one node at a time with ◀ ▶ buttons.' },
  { icon: '⚡', text: 'Compare Mode runs two algorithms simultaneously on the same maze.' },
  { icon: '📤', text: 'Export as PNG screenshot, CSV stats, or a shareable URL.' },
];

export default function HelpModal({ onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="bg-[#0f1524] border border-slate-700/60 rounded-2xl p-6 max-w-2xl w-full shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-black text-white">Help & Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Keyboard shortcuts */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 mb-3">Keyboard Shortcuts</h3>
            <div className="flex flex-col gap-1.5">
              {shortcuts.map(({ key, desc }) => (
                <div key={key} className="flex items-center gap-3">
                  <kbd className="inline-flex items-center justify-center min-w-[44px] px-2 py-1 rounded-lg bg-slate-800 border border-slate-600 text-xs font-mono font-bold text-slate-200 flex-shrink-0">
                    {key}
                  </kbd>
                  <span className="text-xs text-slate-400">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 mb-3">Tips & Features</h3>
            <div className="flex flex-col gap-3">
              {tips.map(({ icon, text }) => (
                <div key={text} className="flex gap-2.5">
                  <span className="text-base flex-shrink-0">{icon}</span>
                  <span className="text-xs text-slate-400 leading-relaxed">{text}</span>
                </div>
              ))}
            </div>

            {/* Terrain legend */}
            <div className="mt-4 pt-4 border-t border-slate-800">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 mb-2">Terrain Weights</h3>
              <div className="flex flex-col gap-1.5">
                {[
                  { color: 'bg-amber-900 border-amber-700/40', label: 'Mud',   weight: '×3' },
                  { color: 'bg-blue-800 border-blue-600/40',   label: 'Water', weight: '×5' },
                  { color: 'bg-yellow-700 border-yellow-600/40', label: 'Sand', weight: '×2' },
                ].map(({ color, label, weight }) => (
                  <div key={label} className="flex items-center gap-2">
                    <div className={`w-3.5 h-3.5 rounded-sm border ${color}`} />
                    <span className="text-xs text-slate-300">{label}</span>
                    <span className="text-xs text-slate-500 ml-auto">{weight} cost</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-all shadow-[0_0_12px_rgba(79,70,229,0.4)]"
          >
            Got it
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
