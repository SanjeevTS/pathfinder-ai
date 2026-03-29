import { motion, AnimatePresence } from 'framer-motion';

const StepLog = ({ steps }) => {
  const visibleSteps = steps.slice(-6);

  if (visibleSteps.length === 0) {
    return (
      <div className="font-mono text-xs text-slate-500 bg-black/20 p-2 rounded-md">
        Run algorithm to see steps...
      </div>
    );
  }

  return (
    <div className="space-y-1 max-h-[160px] overflow-hidden">
      <AnimatePresence mode="popLayout">
        <div className="font-mono text-[11px]">
          {visibleSteps.map((step, i) => (
            <motion.div
              key={step.id || i}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="py-1 text-slate-400 border-b border-white/5 last:border-0"
            >
              <span className="text-indigo-400 font-bold w-10 inline-block">#{step.step}</span>
              Visiting ({step.row}, {step.col})
              {step.distance !== undefined && (
                <span className="text-slate-500 ml-2">dist: {step.distance}</span>
              )}
            </motion.div>
          ))}
        </div>
      </AnimatePresence>
    </div>
  );
};

export default StepLog;
