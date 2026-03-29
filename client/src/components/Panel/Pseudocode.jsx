import { motion } from 'framer-motion';

const Pseudocode = ({ lines, activeLine }) => {
  return (
    <div className="font-mono text-[11px] space-y-0.5 bg-[#0a0f1c] p-3 rounded-lg border border-slate-800">
      {lines.map((line, i) => {
        const isActive = i === activeLine;
        return (
          <motion.div
            key={i}
            animate={{
              backgroundColor: isActive ? 'rgba(79, 70, 229, 0.15)' : 'transparent',
              x: isActive ? 2 : 0,
            }}
            transition={{ duration: 0.2 }}
            className={`px-1 py-0.5 rounded flex items-start ${
              isActive ? 'text-indigo-300 font-bold' : 'text-slate-400'
            }`}
          >
            <span className="inline-block w-4 text-right mr-3 text-slate-600 flex-shrink-0">{i + 1}</span>
            <span className="whitespace-pre-wrap leading-relaxed">{line}</span>
          </motion.div>
        );
      })}
    </div>
  );
};

export default Pseudocode;
