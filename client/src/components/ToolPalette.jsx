import { BoxSelect, Eraser, MousePointer2 } from 'lucide-react';

// Tool definitions
const TOOLS = [
  {
    key: 'wall',
    label: 'Wall',
    hint: 'Draw wall cells',
    icon: <BoxSelect size={14} />,
  },
  {
    key: 'mud',
    label: 'Mud ×3',
    hint: 'Mud terrain — cost ×3',
    icon: <span className="w-3.5 h-3.5 rounded-sm bg-amber-900 border border-amber-700/60 inline-block" />,
  },
  {
    key: 'water',
    label: 'Water ×5',
    hint: 'Water terrain — cost ×5',
    icon: <span className="w-3.5 h-3.5 rounded-sm bg-blue-800 border border-blue-700/60 inline-block" />,
  },
  {
    key: 'sand',
    label: 'Sand ×2',
    hint: 'Sand terrain — cost ×2',
    icon: <span className="w-3.5 h-3.5 rounded-sm bg-yellow-700 border border-yellow-600/60 inline-block" />,
  },
  null,
  {
    key: 'start',
    label: 'Start',
    hint: 'Place start node',
    icon: <span className="w-3.5 h-3.5 rounded-sm bg-emerald-500 inline-block" />,
  },
  {
    key: 'end',
    label: 'End',
    hint: 'Place end node',
    icon: <span className="w-3.5 h-3.5 rounded-sm bg-rose-500 inline-block" />,
  },
  null,
  {
    key: 'erase',
    label: 'Erase',
    hint: 'Erase cells',
    icon: <Eraser size={14} />,
  },
];

// Compact workflow dots
const WORKFLOW_LABELS = ['Algo', 'Nodes', 'Draw', 'Run', 'Done'];

export default function ToolPalette({
  drawMode, setDrawMode,
  placingMode, setPlacingMode,
  isRunning,
  workflowStep,
}) {
  const activeTool = placingMode || drawMode;

  const handleClick = (key) => {
    if (isRunning) return;
    if (key === 'start' || key === 'end') {
      setPlacingMode(placingMode === key ? null : key);
      setDrawMode(null);
    } else {
      setDrawMode(drawMode === key ? null : key);
      setPlacingMode(null);
    }
  };

  return (
    <div className="w-11 flex-shrink-0 flex flex-col items-center py-3 gap-0.5 bg-[#0e0e1c] border-r border-[#2d2d44]/40 z-10">
      {/* No-tool (deselect) */}
      <ToolBtn
        icon={<MousePointer2 size={13} />}
        isActive={!activeTool}
        isDisabled={isRunning}
        title="Select (deselect tool)"
        onClick={() => { setDrawMode(null); setPlacingMode(null); }}
      />

      <div className="w-5 h-px bg-[#2d2d44]/40 my-1" />

      {TOOLS.map((tool, i) =>
        tool === null ? (
          <div key={`sep-${i}`} className="w-5 h-px bg-[#2d2d44]/40 my-1" />
        ) : (
          <ToolBtn
            key={tool.key}
            icon={tool.icon}
            isActive={activeTool === tool.key}
            isDisabled={isRunning}
            title={`${tool.label} — ${tool.hint}`}
            onClick={() => handleClick(tool.key)}
          />
        )
      )}

      {/* Push workflow indicator to bottom */}
      <div className="flex-1" />
      <div className="w-5 h-px bg-[#2d2d44]/40 mb-1" />

      {/* Mini workflow indicator: 5 stacked dots */}
      <div className="flex flex-col items-center gap-1 pb-1">
        {WORKFLOW_LABELS.map((label, i) => {
          const stepNum = i + 1;
          const isActive = workflowStep === stepNum;
          const isPast   = workflowStep > stepNum;
          return (
            <div
              key={label}
              title={`Step ${stepNum}: ${label}`}
              className={`w-2 h-2 rounded-full transition-all ${
                isPast   ? 'bg-emerald-500 shadow-[0_0_4px_rgba(16,185,129,0.6)]' :
                isActive ? 'bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.8)]' :
                           'bg-[#2d2d44]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

function ToolBtn({ icon, isActive, isDisabled, title, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      title={title}
      className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all ${
        isActive
          ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/50'
          : 'text-slate-500 hover:text-slate-200 hover:bg-[#1a1a2e] border border-transparent'
      } disabled:opacity-30`}
    >
      {icon}
    </button>
  );
}
