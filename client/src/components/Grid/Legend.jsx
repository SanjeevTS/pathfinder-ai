const Legend = () => {
  const items = [
    { label: 'Start node',     color: 'bg-emerald-500' },
    { label: 'End node',       color: 'bg-rose-500' },
    { label: 'Wall',           color: 'bg-slate-100 border-slate-300' },
    { label: 'Visited',        color: 'bg-indigo-600' },
    { label: 'Shortest path',  color: 'bg-amber-400' },
    { label: 'Unvisited',      color: 'bg-[#1e293b]' },
  ];

  const terrain = [
    { label: 'Mud (×3)',   color: 'bg-amber-900 border-amber-700/50' },
    { label: 'Water (×5)', color: 'bg-blue-800  border-blue-700/50' },
    { label: 'Sand (×2)',  color: 'bg-yellow-700 border-yellow-600/50' },
  ];

  return (
    <div className="w-full">
      <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 mb-3 px-2">Legend</h3>
      <div className="flex flex-col gap-2 px-2">
        {items.map(({ label, color }) => (
          <div key={label} className="flex items-center gap-3">
            <div className={`w-4 h-4 rounded-sm ${color} border border-slate-700 flex-shrink-0`} />
            <span className="text-xs font-medium text-slate-300">{label}</span>
          </div>
        ))}
      </div>

      <div className="h-px bg-slate-800 w-full my-4" />

      <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 mb-3 px-2">Terrain (Weighted)</h3>
      <div className="flex flex-col gap-2 px-2">
        {terrain.map(({ label, color }) => (
          <div key={label} className="flex items-center gap-3">
            <div className={`w-4 h-4 rounded-sm ${color} border flex-shrink-0`} />
            <span className="text-xs font-medium text-slate-300">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Legend;
