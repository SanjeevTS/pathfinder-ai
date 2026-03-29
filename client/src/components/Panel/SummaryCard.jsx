import { motion } from 'framer-motion';

const SummaryCard = ({ results, darkMode }) => {
  if (!results || results.length === 0) return null;

  const headers = ['Algorithm', 'Visited', 'Path Len', 'Time (ms)'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl overflow-hidden ${darkMode ? 'bg-slate-700/50 border border-slate-600/50' : 'bg-white border border-slate-200 shadow-md'}`}
    >
      <div className={`px-4 py-2 text-xs font-bold uppercase tracking-wider ${darkMode ? 'bg-gradient-to-r from-violet-600/30 to-fuchsia-600/30 text-violet-300' : 'bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-700'}`}>
        Comparison Summary
      </div>
      <table className="w-full text-xs">
        <thead>
          <tr className={darkMode ? 'text-slate-400' : 'text-slate-500'}>
            {headers.map(h => (
              <th key={h} className="px-3 py-2 text-left font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => {
            const best = r.pathLength > 0 && r.pathLength === Math.min(...results.filter(x => x.pathLength > 0).map(x => x.pathLength));
            return (
              <tr
                key={r.algorithm}
                className={`${i % 2 === 0 ? (darkMode ? 'bg-slate-800/30' : 'bg-slate-50') : ''} ${best ? (darkMode ? 'text-amber-300' : 'text-amber-600') + ' font-bold' : ''}`}
              >
                <td className="px-3 py-2">{r.algorithm}</td>
                <td className="px-3 py-2">{r.nodesVisited}</td>
                <td className="px-3 py-2">{r.pathLength || '—'}</td>
                <td className="px-3 py-2">{r.timeMs}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </motion.div>
  );
};

export default SummaryCard;
