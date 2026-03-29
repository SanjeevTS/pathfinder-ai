import { useCallback, useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import Cell3D from './Cell3D';

// ─── Inner scene — runs inside R3F Canvas context ─────────────────────────────
function Scene({
  grid, displayGrid,
  onCellMouseDown, onCellMouseEnter, onCellMouseUp,
  rows, cols,
  controlsApi,
  onDragChange,
}) {
  const orbitRef = useRef(null);
  const { camera } = useThree();
  // Accumulated pending rotation (button presses add to these)
  const pending = useRef({ dTheta: 0, dPhi: 0, dZoom: 0 });

  const [hoveredCell, setHoveredCell] = useState(null);
  const [isPointerDown, setIsPointerDown] = useState(false);

  const offsetX = -cols / 2 + 0.5;
  const offsetZ = -rows / 2 + 0.5;

  // Expose camera control API to parent (outside Canvas)
  useEffect(() => {
    if (!controlsApi) return;
    const STEP = Math.PI / 12; // 15°
    controlsApi.current = {
      rotateLeft:  () => { pending.current.dTheta -= STEP; },
      rotateRight: () => { pending.current.dTheta += STEP; },
      tiltUp:      () => { pending.current.dPhi   -= STEP; },
      tiltDown:    () => { pending.current.dPhi   += STEP; },
      zoomIn:      () => { pending.current.dZoom  -= 0.22; },
      zoomOut:     () => { pending.current.dZoom  += 0.22; },
      resetView:   () => {
        if (orbitRef.current) {
          orbitRef.current.reset();
        }
      },
      getAngles: () => {
        if (!orbitRef.current) return { azimuth: 0, polar: 0 };
        return {
          azimuth: orbitRef.current.getAzimuthalAngle(),
          polar:   orbitRef.current.getPolarAngle(),
        };
      },
    };
  }, [controlsApi]);

  // Smooth animation loop — applies pending rotations each frame
  useFrame(() => {
    const { dTheta, dPhi, dZoom } = pending.current;
    if (Math.abs(dTheta) < 1e-4 && Math.abs(dPhi) < 1e-4 && Math.abs(dZoom) < 1e-4) return;

    const ctrl = orbitRef.current;
    if (!ctrl) return;

    const LERP = 0.14; // ~200ms ease-out at 60fps

    if (Math.abs(dTheta) > 1e-4 || Math.abs(dPhi) > 1e-4) {
      const offset = new THREE.Vector3().subVectors(camera.position, ctrl.target);
      const sph = new THREE.Spherical().setFromVector3(offset);
      sph.theta += dTheta * LERP;
      sph.phi    = THREE.MathUtils.clamp(sph.phi + dPhi * LERP, 0.01, Math.PI - 0.01);
      camera.position.copy(ctrl.target).add(new THREE.Vector3().setFromSpherical(sph));
      camera.lookAt(ctrl.target);
    }

    if (Math.abs(dZoom) > 1e-4) {
      const offset = new THREE.Vector3().subVectors(camera.position, ctrl.target);
      const d = offset.length();
      const newD = THREE.MathUtils.clamp(d * (1 + dZoom * LERP), 8, 60);
      offset.normalize().multiplyScalar(newD);
      camera.position.copy(ctrl.target).add(offset);
    }

    // Decay pending values
    pending.current.dTheta *= (1 - LERP);
    pending.current.dPhi   *= (1 - LERP);
    pending.current.dZoom  *= (1 - LERP);
    if (Math.abs(pending.current.dTheta) < 1e-4) pending.current.dTheta = 0;
    if (Math.abs(pending.current.dPhi)   < 1e-4) pending.current.dPhi   = 0;
    if (Math.abs(pending.current.dZoom)  < 1e-4) pending.current.dZoom  = 0;
  });

  const getType = useCallback((row, col) => {
    if (displayGrid && displayGrid[row]?.[col]) return displayGrid[row][col];
    const val = grid[row][col];
    if (val === 1) return 'wall';
    if (val === 2) return 'start';
    if (val === 3) return 'end';
    if (val === 4) return 'mud';
    if (val === 5) return 'water';
    if (val === 6) return 'sand';
    return 'empty';
  }, [grid, displayGrid]);

  return (
    <>
      <color attach="background" args={['#0a0a1a']} />

      <gridHelper
        args={[Math.max(rows, cols) * 1.5, Math.max(rows, cols) * 1.5, '#1a1a2e', '#12121e']}
        position={[0, -0.01, 0]}
      />

      <ambientLight intensity={0.5} />
      <directionalLight
        castShadow position={[10, 20, 10]} intensity={1.5}
        shadow-mapSize-width={1024} shadow-mapSize-height={1024}
      />
      <pointLight position={[-10, 10, -10]} intensity={0.5} color="#4f46e5" />
      <pointLight position={[10, 10, 10]} intensity={0.4} color="#0ea5e9" />

      <group position={[offsetX, 0, offsetZ]}>
        {/* Column labels */}
        {Array.from({ length: cols }, (_, c) => (
          <Text key={`col-${c}`} position={[c, 0.15, -1.4]}
            rotation={[-Math.PI / 2, 0, 0]} fontSize={0.28} color="#2d2d44" anchorX="center" anchorY="middle">
            {c}
          </Text>
        ))}
        {/* Row labels */}
        {Array.from({ length: rows }, (_, r) => (
          <Text key={`row-${r}`} position={[-1.4, 0.15, r]}
            rotation={[-Math.PI / 2, 0, 0]} fontSize={0.28} color="#2d2d44" anchorX="center" anchorY="middle">
            {r}
          </Text>
        ))}

        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => (
            <Cell3D
              key={`${r}-${c}`}
              type={getType(r, c)}
              row={r} col={c}
              isHovered={hoveredCell?.[0] === r && hoveredCell?.[1] === c}
              onPointerDown={(row, col) => {
                setIsPointerDown(true);
                onCellMouseDown(row, col);
              }}
              onPointerEnter={(row, col) => {
                setHoveredCell([row, col]);
                if (isPointerDown) onCellMouseEnter(row, col);
              }}
              onPointerLeave={() => setHoveredCell(null)}
              onPointerUp={() => {
                setIsPointerDown(false);
                onCellMouseUp();
              }}
            />
          ))
        )}
      </group>

      <ContactShadows position={[0, -0.05, 0]} opacity={0.5} scale={40} blur={2} far={4} />

      <OrbitControls
        ref={orbitRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={8}
        maxDistance={60}
        target={[0, 0, 0]}
        // Right-click + middle-click rotate; left click reserved for cell painting
        mouseButtons={{ LEFT: null, MIDDLE: THREE.MOUSE.ROTATE, RIGHT: THREE.MOUSE.ROTATE }}
        touches={{ ONE: null, TWO: THREE.TOUCH.DOLLY_ROTATE }}
        onStart={() => onDragChange?.(true)}
        onEnd={()   => onDragChange?.(false)}
      />
    </>
  );
}

// ─── Rotation compass overlay ─────────────────────────────────────────────────
function Compass({ controlsApi }) {
  const [angles, setAngles] = useState({ azimuth: 0, polar: Math.PI / 4 });

  useEffect(() => {
    let raf;
    const tick = () => {
      const a = controlsApi?.current?.getAngles?.();
      if (a) setAngles(a);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [controlsApi]);

  // North arrow direction based on azimuth angle
  const az  = angles.azimuth;
  const pol = angles.polar;
  const nx  = Math.sin(az);
  const ny  = -Math.cos(az);
  // Tilt indicator: 0 = top-down, PI/2 = horizontal
  const tiltPct = Math.round((pol / Math.PI) * 100);

  return (
    <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
      <div className="w-12 h-12 rounded-full bg-[#0e0e1c]/85 border border-[#2d2d44]/60 backdrop-blur-md flex items-center justify-center relative">
        {/* Compass ring ticks */}
        {['N','E','S','W'].map((dir, i) => {
          const a = (i * Math.PI / 2);
          const x = Math.sin(a) * 16;
          const y = -Math.cos(a) * 16;
          return (
            <span
              key={dir}
              style={{ position: 'absolute', left: `calc(50% + ${x}px - 4px)`, top: `calc(50% + ${y}px - 4px)`, width: 8, height: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              className="text-[7px] font-bold text-slate-600"
            >
              {dir}
            </span>
          );
        })}
        {/* North arrow */}
        <svg width="24" height="24" viewBox="-12 -12 24 24" style={{ position: 'absolute' }}>
          <line
            x1={0} y1={0}
            x2={nx * 9} y2={ny * 9}
            stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round"
          />
          <circle cx={nx * 9} cy={ny * 9} r="2" fill="#6366f1" />
          <circle cx={0} cy={0} r="1.5" fill="#475569" />
        </svg>
        {/* Tilt label */}
        <span
          style={{ position: 'absolute', bottom: -14, left: '50%', transform: 'translateX(-50%)' }}
          className="text-[8px] font-mono text-slate-600 whitespace-nowrap"
        >
          {tiltPct}%↕
        </span>
      </div>
    </div>
  );
}

// ─── Outer container (forwardRef, exposes camera API) ────────────────────────
const Grid3DContainer = forwardRef(function Grid3DContainer(
  { grid, displayGrid, onCellMouseDown, onCellMouseEnter, onCellMouseUp, rows, cols },
  ref
) {
  const controlsApi = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredCell, setHoveredCell] = useState(null);

  // Forward API to parent ref
  useImperativeHandle(ref, () => ({
    rotateLeft:  () => controlsApi.current?.rotateLeft?.(),
    rotateRight: () => controlsApi.current?.rotateRight?.(),
    tiltUp:      () => controlsApi.current?.tiltUp?.(),
    tiltDown:    () => controlsApi.current?.tiltDown?.(),
    zoomIn:      () => controlsApi.current?.zoomIn?.(),
    zoomOut:     () => controlsApi.current?.zoomOut?.(),
    resetView:   () => controlsApi.current?.resetView?.(),
  }), []);

  return (
    <div
      className="w-full h-full relative"
      style={{ opacity: isDragging ? 0.9 : 1, transition: 'opacity 0.1s' }}
      onPointerLeave={() => setHoveredCell(null)}
    >
      <Canvas
        camera={{ position: [cols * 0.8, cols * 1.2, cols * 0.8], fov: 35 }}
        gl={{ preserveDrawingBuffer: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <Scene
          grid={grid}
          displayGrid={displayGrid}
          onCellMouseDown={onCellMouseDown}
          onCellMouseEnter={onCellMouseEnter}
          onCellMouseUp={onCellMouseUp}
          rows={rows}
          cols={cols}
          controlsApi={controlsApi}
          onDragChange={setIsDragging}
        />
      </Canvas>

      {/* Hover coordinate tooltip */}
      {hoveredCell && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#12121e]/80 border border-[#2d2d44] text-[11px] font-mono text-slate-400 pointer-events-none backdrop-blur-sm">
          ({hoveredCell[0]}, {hoveredCell[1]})
        </div>
      )}

      {/* Rotation compass */}
      <Compass controlsApi={controlsApi} />

      {/* Drag hint */}
      {isDragging && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#1a1a2e]/80 border border-[#2d2d44] text-[10px] text-slate-500 pointer-events-none backdrop-blur-sm">
          Right-drag to rotate
        </div>
      )}
    </div>
  );
});

export default Grid3DContainer;
