import { useRef } from 'react';
import { useSpring, a } from '@react-spring/three';

const CELL_CONFIG = {
  empty:   { color: '#1e293b', height: 0.1, emissive: 0 },
  wall:    { color: '#f8fafc', height: 1.0, emissive: 0 },
  start:   { color: '#10b981', height: 0.4, emissive: 0.6 },
  end:     { color: '#f43f5e', height: 0.4, emissive: 0.6 },
  visited: { color: '#4f46e5', height: 0.1, emissive: 0.4 },
  path:    { color: '#fbbf24', height: 0.3, emissive: 0.8 },
  mud:     { color: '#78350f', height: 0.45, emissive: 0.1 },
  water:   { color: '#1d4ed8', height: 0.2, emissive: 0.2 },
  sand:    { color: '#b45309', height: 0.3, emissive: 0.1 },
};

const HOVER_TINT = 0.3; // extra emissive when hovered

export default function Cell3D({ type, row, col, isHovered, onPointerDown, onPointerEnter, onPointerLeave, onPointerUp }) {
  const meshRef = useRef();
  const cfg = CELL_CONFIG[type] ?? CELL_CONFIG.empty;

  const { scaleY, posY, color, emissiveIntensity } = useSpring({
    scaleY: cfg.height,
    posY: cfg.height / 2,
    color: isHovered && type !== 'wall' ? lightenHex(cfg.color) : cfg.color,
    emissiveIntensity: cfg.emissive + (isHovered ? HOVER_TINT : 0),
    config: { mass: 1, tension: 170, friction: 20 },
  });

  return (
    <a.mesh
      position-x={col}
      position-z={row}
      position-y={posY}
      scale-y={scaleY}
      ref={meshRef}
      onPointerDown={(e) => { e.stopPropagation(); onPointerDown(row, col); }}
      onPointerEnter={(e) => { e.stopPropagation(); onPointerEnter(row, col); }}
      onPointerLeave={(e) => { e.stopPropagation(); onPointerLeave?.(); }}
      onPointerUp={(e) => { e.stopPropagation(); onPointerUp(); }}
    >
      <boxGeometry args={[0.95, 1, 0.95]} />
      <a.meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={emissiveIntensity}
        roughness={type === 'water' ? 0.05 : 0.2}
        metalness={type === 'water' ? 0.3 : 0.1}
        toneMapped={false}
      />
    </a.mesh>
  );
}

// Slightly brightens a hex colour for hover feedback
function lightenHex(hex) {
  try {
    const n = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, ((n >> 16) & 0xff) + 40);
    const g = Math.min(255, ((n >> 8)  & 0xff) + 40);
    const b = Math.min(255, ( n        & 0xff)  + 40);
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  } catch { return hex; }
}
