import { useMemo } from "react";
import type { SimulationResult } from "../types";

interface NetworkGraphProps {
  result: SimulationResult;
  supply: number[];
  playbackStep?: number | null;
  onEdgeClick?: (idx: number) => void;
}

const NODE_POSITIONS: { x: number; y: number }[] = [
  { x: 100, y: 70 },
  { x: 340, y: 50 },
  { x: 200, y: 195 },
  { x: 440, y: 195 },
  { x: 340, y: 330 },
  { x: 540, y: 330 },
];

const NODE_NAMES = ["A", "B", "C", "D", "E", "F"];

function ratioColor(r: number) {
  if (r > 0.85) return { fill: "#f87171", glow: "#f87171" };
  if (r > 0.6) return { fill: "#fbbf24", glow: "#fbbf24" };
  return { fill: "#4ade80", glow: "#4ade80" };
}

function edgePath(x1: number, y1: number, x2: number, y2: number, curve = 0): string {
  if (curve === 0) return `M ${x1} ${y1} L ${x2} ${y2}`;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  return `M ${x1} ${y1} Q ${mx - dy * curve} ${my + dx * curve} ${x2} ${y2}`;
}

function pathMid(x1: number, y1: number, x2: number, y2: number, curve = 0) {
  if (curve === 0) return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const cx = mx - dy * curve;
  const cy = my + dx * curve;
  return { x: 0.25 * x1 + 0.5 * cx + 0.25 * x2, y: 0.25 * y1 + 0.5 * cy + 0.25 * y2 };
}

export function NetworkGraph({ result, supply, playbackStep, onEdgeClick }: NetworkGraphProps) {
  const { edges, nodeCount } = result;
  
  // Override traffic state if in playback mode
  const activeFlows = playbackStep != null && result.flowHistory 
    ? result.flowHistory[playbackStep] 
    : result.flows;
    
  const activeCongestion = playbackStep != null && result.flowHistory
    ? activeFlows.map((f, i) => f / edges[i].capacity)
    : result.edgeCongestion;

  const positions = useMemo(() => {
    if (nodeCount <= 6) return NODE_POSITIONS;
    const pos: { x: number; y: number }[] = [];
    const cx = 320, cy = 200, r = 160;
    for (let i = 0; i < nodeCount; i++) {
      const angle = (2 * Math.PI * i) / nodeCount - Math.PI / 2;
      pos.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
    return pos;
  }, [nodeCount]);

  return (
    <div className="card p-6 animate-fade-in-up relative overflow-hidden" style={{ animationDelay: "120ms" }}>
      {/* Ambient background glow */}
      <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-[var(--color-primary)]/[0.02] rounded-full blur-3xl pointer-events-none" />

      {/* Title + Legend */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          Network Topology
          <span className="badge bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] animate-pulse" />
            Live Traffic
          </span>
        </h2>
        <div className="flex gap-4 text-[11px] text-[var(--color-text-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1.5 rounded-full bg-[#4ade80]" /> Clear
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1.5 rounded-full bg-[#fbbf24]" /> Busy
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1.5 rounded-full bg-[#f87171]" /> Jam
          </span>
        </div>
      </div>

      <svg viewBox="0 0 640 400" className="w-full relative z-10" style={{ minHeight: 300 }}>
        <defs>
          <marker id="arr" viewBox="0 0 10 8" refX="9" refY="4" markerWidth="7" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 4 L 0 8 z" fill="rgba(255,255,255,0.2)" />
          </marker>
          {/* Glow filters for edges */}
          <filter id="edge-glow-green" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" />
          </filter>
          <filter id="edge-glow-yellow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" />
          </filter>
          <filter id="edge-glow-red" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
          </filter>
          {/* Node glow */}
          <filter id="node-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" />
          </filter>
          {/* Blocked pattern */}
          <pattern id="blocked-pattern" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="10" fill="#f87171" />
            <rect x="5" width="5" height="10" fill="#0f0f14" />
          </pattern>
        </defs>

        {/* Edges */}
        {edges.map((edge, idx) => {
          const from = positions[edge.start];
          const to = positions[edge.end];
          if (!from || !to) return null;

          const ratio = activeCongestion[idx];
          const isBlocked = edge.capacity < 20;
          const fill = isBlocked ? "#f87171" : ratioColor(ratio).fill;
          const visualRatio = Math.min(ratio, 1.5);
          const width = 2.5 + visualRatio * 3.5;
          const carGap = Math.max(4, 50 - (visualRatio * 46));
          const duration = 15 + (visualRatio * 135);
          const curve = 0.06;

          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const fx = from.x + dx * (18 / dist);
          const fy = from.y + dy * (18 / dist);
          const tx = to.x - dx * (24 / dist);
          const ty = to.y - dy * (24 / dist);

          const d = edgePath(fx, fy, tx, ty, curve);
          const mid = pathMid(fx, fy, tx, ty, curve);
          const glowFilter = ratio > 0.85 ? "url(#edge-glow-red)" : ratio > 0.6 ? "url(#edge-glow-yellow)" : "url(#edge-glow-green)";

          return (
            <g key={idx} 
               onClick={() => onEdgeClick?.(idx)} 
               className={onEdgeClick ? "cursor-pointer group" : ""}
            >
              {/* Invisible interactive hit area */}
              <path d={d} fill="none" stroke="transparent" strokeWidth={30} />
              
              {/* Neon glow underneath */}
              <path d={d} fill="none" stroke={fill} strokeWidth={width + 8}
                opacity={0.12} strokeLinecap="round" filter={glowFilter} 
                className={onEdgeClick ? "group-hover:opacity-30 transition-opacity" : ""} />

              {/* Main path */}
              <path d={d} fill="none" stroke={isBlocked ? "url(#blocked-pattern)" : fill} strokeWidth={width}
                opacity={0.55} strokeLinecap="round" markerEnd={isBlocked ? undefined : "url(#arr)"} />

              {/* Traffic particles */}
              {!isBlocked && activeFlows[idx] > 0.1 && (
                <path d={d} fill="none" stroke="#ffffff" strokeWidth={Math.min(width * 0.6, 4)}
                  strokeLinecap="round" strokeDasharray={`3 ${carGap}`}
                  opacity={ratio > 0.85 ? 0.85 : 0.6}
                  style={{ animation: `drive ${duration}s linear infinite` }} />
              )}

              {/* Flow pill */}
              <rect x={mid.x - 22} y={mid.y - 10} width={44} height={20}
                rx={10} fill="rgba(8,8,13,0.85)" stroke={fill} strokeWidth={0.8}
                opacity={0.95} />
              <text x={mid.x} y={mid.y + 3.5} textAnchor="middle"
                fontSize={10} fontWeight={700}
                fontFamily="JetBrains Mono, monospace" fill={fill}>
                {isBlocked ? "X" : activeFlows[idx].toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Nodes with supply/demand pulse rings */}
        {Array.from({ length: nodeCount }).map((_, i) => {
          const pos = positions[i];
          if (!pos) return null;
          const s = supply[i] ?? 0;
          const isSource = s > 0;
          const isSink = s < 0;
          const nodeColor = isSource ? "#4ade80" : isSink ? "#f87171" : "var(--color-primary)";
          const pulseIntensity = Math.min(Math.abs(s) / 1000, 1);

          return (
            <g key={`n-${i}`}>
              {/* Animated pulse ring for sources/sinks */}
              {(isSource || isSink) && (
                <>
                  <circle cx={pos.x} cy={pos.y} r={22} fill="none"
                    stroke={nodeColor} strokeWidth={1.5} opacity={0.4 * pulseIntensity}
                    style={{ animation: "pulse-ring 2s cubic-bezier(0, 0, 0.2, 1) infinite", transformOrigin: `${pos.x}px ${pos.y}px` }} />
                  <circle cx={pos.x} cy={pos.y} r={22} fill="none"
                    stroke={nodeColor} strokeWidth={1} opacity={0.25 * pulseIntensity}
                    style={{ animation: "pulse-ring 2s cubic-bezier(0, 0, 0.2, 1) infinite 0.5s", transformOrigin: `${pos.x}px ${pos.y}px` }} />
                </>
              )}

              {/* Node glow */}
              <circle cx={pos.x} cy={pos.y} r={18}
                fill={nodeColor} opacity={0.08} filter="url(#node-glow)" />

              {/* Node body */}
              <circle cx={pos.x} cy={pos.y} r={22}
                fill="rgba(8,8,13,0.9)" stroke={nodeColor} strokeWidth={2} />
              
              {/* Node label */}
              <text x={pos.x} y={pos.y - 2} textAnchor="middle"
                dominantBaseline="central" fontSize={15} fontWeight={800}
                fill={nodeColor} fontFamily="Inter, sans-serif">
                {NODE_NAMES[i] ?? i}
              </text>
              
              {/* Supply/demand indicator */}
              <text x={pos.x} y={pos.y + 12} textAnchor="middle" fontSize={8} fontWeight={600}
                fill={nodeColor} opacity={0.7} fontFamily="JetBrains Mono, monospace">
                {s > 0 ? `+${s}` : s < 0 ? String(s) : ""}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
