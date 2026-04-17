import type { SimulationResult } from "../types";

interface NetworkHealthProps {
  result: SimulationResult;
}

export function NetworkHealth({ result }: NetworkHealthProps) {
  const { edgeCongestion, flows } = result;
  
  // Calculate overall network health: 0 = gridlock, 100 = perfect flow
  const avgCongestion = edgeCongestion.reduce((a, b) => a + b, 0) / edgeCongestion.length;
  const maxCongestion = Math.max(...edgeCongestion);
  const totalFlow = flows.reduce((a, b) => a + b, 0);
  
  // Health score: inverse of congestion, weighted
  const rawHealth = Math.max(0, 1 - (avgCongestion * 0.6 + maxCongestion * 0.4) / 1.5);
  const health = Math.round(rawHealth * 100);
  
  // Count roads by status
  const clear = edgeCongestion.filter(r => r <= 0.6).length;
  const busy = edgeCongestion.filter(r => r > 0.6 && r <= 0.85).length;
  const jammed = edgeCongestion.filter(r => r > 0.85).length;
  
  // SVG circular gauge
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - rawHealth);
  
  // Color based on health
  const gaugeColor = health > 70 ? "#4ade80" : health > 40 ? "#fbbf24" : "#f87171";
  const label = health > 70 ? "Healthy" : health > 40 ? "Stressed" : "Critical";

  return (
    <div className="card-glow p-6 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
      <div className="flex items-center gap-6">
        {/* Gauge */}
        <div className="relative flex-shrink-0">
          <svg width="110" height="110" viewBox="0 0 110 110" className="animate-float">
            {/* Background ring */}
            <circle cx="55" cy="55" r={radius} fill="none"
              stroke="rgba(255,255,255,0.04)" strokeWidth={8} />
            {/* Colored arc */}
            <circle cx="55" cy="55" r={radius} fill="none"
              stroke={gaugeColor} strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 55 55)"
              style={{ animation: "gauge-fill 1.2s cubic-bezier(0.16, 1, 0.3, 1) both", transition: "stroke-dashoffset 0.8s ease" }}
              filter="url(#glow)"
            />
            {/* Glow filter */}
            <defs>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Center text */}
            <text x="55" y="50" textAnchor="middle" fontSize="28" fontWeight="800"
              fill={gaugeColor} fontFamily="Inter, sans-serif">{health}</text>
            <text x="55" y="68" textAnchor="middle" fontSize="10" fontWeight="600"
              fill="rgba(255,255,255,0.4)" fontFamily="Inter, sans-serif" letterSpacing="0.1em">{label.toUpperCase()}</text>
          </svg>
        </div>

        {/* Stats grid */}
        <div className="flex-1 grid grid-cols-2 gap-x-6 gap-y-3">
          <div>
            <p className="text-[10px] text-[var(--color-text-dim)] uppercase tracking-wider font-semibold mb-0.5">Total Flow</p>
            <p className="text-lg font-bold font-mono text-white">{totalFlow.toFixed(0)}<span className="text-xs text-[var(--color-text-dim)] font-sans ml-1">veh</span></p>
          </div>
          <div>
            <p className="text-[10px] text-[var(--color-text-dim)] uppercase tracking-wider font-semibold mb-0.5">Peak Load</p>
            <p className="text-lg font-bold font-mono" style={{ color: maxCongestion > 0.85 ? "#f87171" : "#fbbf24" }}>
              {(maxCongestion * 100).toFixed(0)}%
            </p>
          </div>
          <div className="col-span-2 flex gap-3 mt-1">
            <span className="badge bg-[#4ade80]/10 text-[#4ade80] border border-[#4ade80]/15">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
              {clear} Clear
            </span>
            <span className="badge bg-[#fbbf24]/10 text-[#fbbf24] border border-[#fbbf24]/15">
              <span className="w-1.5 h-1.5 rounded-full bg-[#fbbf24]" />
              {busy} Busy
            </span>
            <span className="badge bg-[#f87171]/10 text-[#f87171] border border-[#f87171]/15">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f87171]" />
              {jammed} Jammed
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
