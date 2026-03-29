import { ZoomIn, ZoomOut, RotateCcw, RotateCw, Home, ChevronUp, ChevronDown } from 'lucide-react';

const BTN = 'w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-200 hover:bg-[#2d2d44]/60 transition-all active:scale-95 select-none';
const SEP = <div className="w-4 h-px bg-[#2d2d44]/60 my-0.5" />;

export default function FloatingControls({ gridRef }) {
  const act = (method) => (e) => {
    e.preventDefault();
    gridRef?.current?.[method]?.();
  };

  return (
    <div className="absolute bottom-4 right-4 flex flex-col items-center gap-0.5 p-1.5 rounded-2xl bg-[#0e0e1c]/90 border border-[#2d2d44]/50 backdrop-blur-md shadow-2xl z-20">
      {/* Tilt up */}
      <button onClick={act('tiltUp')} title="Tilt up (−15°)" className={BTN}>
        <ChevronUp size={14} />
      </button>

      {/* Y-axis rotation row */}
      <div className="flex items-center gap-0.5">
        <button onClick={act('rotateLeft')}  title="Rotate left  (−15°)" className={BTN}><RotateCcw size={12} /></button>
        <button onClick={act('rotateRight')} title="Rotate right (+15°)" className={BTN}><RotateCw  size={12} /></button>
      </div>

      {/* Tilt down */}
      <button onClick={act('tiltDown')} title="Tilt down (+15°)" className={BTN}>
        <ChevronDown size={14} />
      </button>

      {SEP}

      {/* Zoom */}
      <button onClick={act('zoomIn')}  title="Zoom in"  className={BTN}><ZoomIn  size={13} /></button>
      <button onClick={act('zoomOut')} title="Zoom out" className={BTN}><ZoomOut size={13} /></button>

      {SEP}

      {/* Reset */}
      <button onClick={act('resetView')} title="Reset view" className={BTN}><Home size={13} /></button>
    </div>
  );
}
