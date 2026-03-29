const Workflow = ({ step }) => {
  const steps = [
    { num: 1, title: 'Choose algorithm', desc: 'BFS · DFS · A* · Dijkstra · Greedy · BiDir' },
    { num: 2, title: 'Place nodes',      desc: 'Set start & end cells' },
    { num: 3, title: 'Draw obstacles',   desc: 'Walls, mud, water, sand' },
    { num: 4, title: 'Visualize',        desc: 'Hit the green button or Space' },
    { num: 5, title: 'Analyse results',  desc: 'Read stats & compare algorithms' }
  ];

  return (
    <div className="w-full">
      <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 mb-4 px-2">Workflow</h3>
      <div className="flex flex-col gap-2 relative">
        <div className="absolute left-[19px] top-6 bottom-6 w-px bg-slate-800 -z-10" />

        {steps.map((s) => {
          const isActive = step === s.num;
          const isPast   = step > s.num;

          let circleClass = 'bg-slate-800 text-slate-400 border border-slate-700';
          let boxClass    = 'border-transparent';
          let titleClass  = 'text-slate-300';

          if (isActive) {
            boxClass    = 'bg-slate-800/40 border-indigo-500/60 workflow-active-glow ring-1 ring-indigo-500/30';
            circleClass = 'bg-indigo-600 text-white border-transparent shadow-[0_0_12px_rgba(79,70,229,0.6)]';
            titleClass  = 'text-indigo-400 font-bold';
          } else if (isPast) {
            boxClass    = 'border-emerald-500/30 bg-emerald-900/10';
            circleClass = 'bg-emerald-500 text-white border-transparent shadow-[0_0_10px_rgba(16,185,129,0.4)]';
            titleClass  = 'text-emerald-400 font-bold';
          }

          return (
            <div
              key={s.num}
              className={`flex items-center gap-4 p-3 rounded-xl border transition-all duration-300 ${boxClass}`}
            >
              <div className={`w-9 h-9 flex-shrink-0 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${circleClass}`}>
                {isPast ? '✓' : s.num}
              </div>
              <div className="flex flex-col min-w-0">
                <span className={`text-sm ${titleClass} transition-colors truncate`}>{s.title}</span>
                <span className="text-xs text-slate-500 truncate">{s.desc}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Workflow;
